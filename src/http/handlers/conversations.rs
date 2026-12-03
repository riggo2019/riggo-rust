use std::collections::BTreeSet;

use laravel::broadcast;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, joined};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::Serialize;

use crate::events::ConversationUpdated;
use crate::models::{
    Conversation, ConversationKind, ConversationPolicy, Message, MessagePayload, Participant, ParticipantRole,
    ReplyPreview, ThemeColor, User, UserSummary,
};

#[derive(Clone, Debug, Serialize)]
pub struct ParticipantSummary {
    #[serde(flatten)]
    pub user: UserSummary,
    pub role: ParticipantRole,
}

#[derive(Clone, Debug, Serialize)]
pub struct ConversationSummary {
    pub id: u64,
    pub kind: ConversationKind,
    pub title: String,
    pub subtitle: Option<String>,
    pub description: Option<String>,
    pub avatar_url: Option<String>,
    pub avatar_color: ThemeColor,
    pub peer: Option<UserSummary>,
    pub participants: Vec<ParticipantSummary>,
    pub last_message_preview: Option<String>,
    pub last_message_sender: Option<String>,
    pub updated_at: Timestamp,
    pub unread_count: u64,
}

#[laravel::input]
#[validate(authenticated)]
pub struct StoreGroupConversation {
    #[validate(required, min_length(2), max_length(120))]
    pub name: String,
    #[validate(max_length(280))]
    pub description: Option<String>,
    #[serde(default)]
    pub avatar_color: ThemeColor,
    #[validate(bail, required, min_items(1), max_items(50), each(exists(User::id)))]
    pub member_ids: Vec<u64>,
}

#[laravel::auth::page(home)]
pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let (conversations, directory) = load_sidebar(&user).await?;

    Ok(inertia::render(
        "Chat/Index",
        props! {
            conversations,
            directory,
            active_conversation => Option::<ConversationSummary>::None,
            messages => Vec::<MessagePayload>::new(),
        },
    ))
}

pub async fn show(mut conversation: Conversation, Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(ConversationPolicy::view, &conversation).await?;

    let now = laravel::now();
    conversation
        .participants()
        .update_join_row(&user, joined!(Participant { last_read_at: &now }))
        .await?;

    let (conversations, directory) = load_sidebar(&user).await?;

    conversation
        .load((
            Conversation::participants,
            Conversation::latest_message.with(Message::sender),
        ))
        .await?;

    let active_conversation = summarize_conversation(&conversation, &user, 0);

    let raw_messages = Message::query()
        .filter(Message::conversation_id.eq(conversation.id))
        .with((Message::sender, Message::reply_to.with(Message::sender)))
        .order_by(Message::id.asc())
        .limit(150)
        .get()
        .await?;

    let messages: Vec<MessagePayload> = raw_messages.iter().map(format_message).collect();

    Ok(inertia::render(
        "Chat/Index",
        props! {
            conversations,
            directory,
            active_conversation => Some(active_conversation),
            messages,
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StoreGroupConversation>,
) -> laravel::Result<Redirect> {
    let now = laravel::now();

    let conversation = create!(Conversation {
        kind: ConversationKind::Group,
        name: Some(&form.name),
        description: form.description.as_deref(),
        avatar_color: form.avatar_color,
        created_by_id: Some(user.id),
        last_message_at: Some(now.clone()),
    })
    .await?;

    conversation
        .participants()
        .attach((
            &user,
            joined!(Participant {
                role: ParticipantRole::Owner,
                last_read_at: &now,
            }),
        ))
        .await?;

    let unique_members: BTreeSet<u64> = form.member_ids.into_iter().filter(|&id| id != user.id).collect();

    for member_id in &unique_members {
        conversation
            .participants()
            .attach((
                *member_id,
                joined!(Participant {
                    role: ParticipantRole::Member,
                    last_read_at: None,
                }),
            ))
            .await?;
    }

    let sender = UserSummary::from(&user);
    for recipient_id in unique_members {
        let _ = broadcast::event(ConversationUpdated {
            recipient_id,
            conversation_id: conversation.id,
            sender: sender.clone(),
            preview: format!("{} đã thêm bạn vào nhóm \"{}\"", user.name, form.name),
            updated_at: now.clone().into(),
        })
        .await;
    }

    Ok(redirect!(show, &conversation))
}

pub(crate) fn format_message(message: &Message) -> MessagePayload {
    let reply_to = (*message.reply_to).as_ref().map(|parent| ReplyPreview {
        id: parent.id,
        body: parent.body.clone(),
        sender_name: parent.sender.name.clone(),
    });

    MessagePayload {
        id: message.id,
        conversation_id: message.conversation_id,
        body: message.body.clone(),
        created_at: message.created_at,
        sender: UserSummary::from(&*message.sender),
        reply_to,
    }
}

async fn load_sidebar(user: &User) -> laravel::Result<(Vec<ConversationSummary>, Vec<UserSummary>)> {
    let joined_conversations = user
        .conversations()
        .joined()
        .query(|q| {
            q.with((
                Conversation::participants,
                Conversation::latest_message.with(Message::sender),
            ))
            .order_by(Conversation::last_message_at.desc())
            .order_by(Conversation::id.desc())
        })
        .get()
        .await?;

    let mut summaries = Vec::with_capacity(joined_conversations.len());
    for item in &joined_conversations {
        let mut unread_query =
            Message::query().filter(Message::conversation_id.eq(item.id) & Message::user_id.ne(user.id));

        if let Some(last_read_at) = item.join.last_read_at {
            unread_query = unread_query.filter(Message::created_at.gt(last_read_at));
        }

        let unread_count = unread_query.count().await?;
        summaries.push(summarize_conversation(item, user, unread_count));
    }

    summaries.sort_by_key(|a| std::cmp::Reverse(a.updated_at));

    let users = User::query()
        .filter(User::id.ne(user.id))
        .order_by(User::name.asc())
        .limit(100)
        .get()
        .await?;

    let directory = users.iter().map(UserSummary::from).collect();

    Ok((summaries, directory))
}

fn summarize_conversation(conversation: &Conversation, viewer: &User, unread_count: u64) -> ConversationSummary {
    let participants: Vec<ParticipantSummary> = conversation
        .participants
        .iter()
        .map(|member| ParticipantSummary {
            user: UserSummary::from(&**member),
            role: member.join.role,
        })
        .collect();

    let peer = if conversation.kind == ConversationKind::Direct {
        participants
            .iter()
            .find(|p| p.user.id != viewer.id)
            .or_else(|| participants.first())
            .map(|p| p.user.clone())
    } else {
        None
    };

    let (title, subtitle, avatar_url, avatar_color) = match (&conversation.kind, &peer) {
        (ConversationKind::Direct, Some(other)) => {
            let sub = match (&other.status_emoji, &other.status_text) {
                (Some(emoji), Some(text)) if !text.is_empty() => Some(format!("{emoji} {text}")),
                (None, Some(text)) if !text.is_empty() => Some(text.clone()),
                _ => Some(format!("@{}", other.username)),
            };
            (other.name.clone(), sub, other.avatar_url.clone(), other.theme_color)
        }
        _ => (
            conversation.name.clone().unwrap_or_else(|| "Nhóm trò chuyện".into()),
            Some(format!("{} thành viên", participants.len())),
            None,
            conversation.avatar_color,
        ),
    };

    let (last_message_preview, last_message_sender) = match &*conversation.latest_message {
        Some(msg) => (Some(msg.body.clone()), Some(msg.sender.name.clone())),
        None => (None, None),
    };

    let updated_at = conversation.last_message_at.unwrap_or(conversation.updated_at);

    ConversationSummary {
        id: conversation.id,
        kind: conversation.kind,
        title,
        subtitle,
        description: conversation.description.clone(),
        avatar_url,
        avatar_color,
        peer,
        participants,
        last_message_preview,
        last_message_sender,
        updated_at,
        unread_count,
    }
}
