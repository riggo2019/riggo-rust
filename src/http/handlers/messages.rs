use laravel::broadcast;
use laravel::model::{create, joined, update};
use laravel::prelude::*;

use crate::events::{ConversationUpdated, MessageDeleted, MessageSent};
use crate::http::handlers::conversations::format_message;
use crate::models::{Conversation, ConversationPolicy, Message, MessagePolicy, Participant, User, UserSummary};

#[laravel::input]
#[validate(authenticated)]
pub struct StoreMessage {
    #[validate(required, max_length(4000))]
    pub body: String,
    #[validate(exists(
        Message::id,
        filter = Message::conversation_id.eq(route::<Conversation>("conversation"))
    ))]
    pub reply_to_id: Option<u64>,
}

pub async fn store(
    mut conversation: Conversation,
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StoreMessage>,
) -> laravel::Result<Redirect> {
    user.authorize(ConversationPolicy::view, &conversation).await?;

    let now = laravel::now();

    let mut message = create!(Message {
        conversation_id: conversation.id,
        user_id: user.id,
        reply_to_id: form.reply_to_id,
        body: &form.body,
    })
    .await?;

    update!(conversation {
        last_message_at: Some(now.clone()),
    })
    .await?;

    conversation
        .participants()
        .update_join_row(&user, joined!(Participant { last_read_at: &now }))
        .await?;

    message
        .load((Message::sender, Message::reply_to.with(Message::sender)))
        .await?;

    let payload = format_message(&message);

    let _ = broadcast::event(MessageSent {
        conversation_id: conversation.id,
        message: payload.clone(),
    })
    .to_others()
    .await;

    let recipient_ids: Vec<u64> = conversation
        .participants()
        .query()
        .filter(User::id.ne(user.id))
        .pluck(User::id)
        .await?;

    let sender_summary = UserSummary::from(&user);
    for recipient_id in recipient_ids {
        let _ = broadcast::event(ConversationUpdated {
            recipient_id,
            conversation_id: conversation.id,
            sender: sender_summary.clone(),
            preview: form.body.clone(),
            updated_at: now.clone().into(),
        })
        .await;
    }

    Ok(Redirect::back())
}

pub async fn destroy(message: Message, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    user.authorize(MessagePolicy::delete, &message).await?;

    let conversation_id = message.conversation_id;
    let message_id = message.id;

    message.delete().await?;

    let _ = broadcast::event(MessageDeleted {
        conversation_id,
        message_id,
    })
    .to_others()
    .await;

    Ok(Redirect::back())
}
