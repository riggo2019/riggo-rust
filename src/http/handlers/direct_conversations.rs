use laravel::model::{create, joined};
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::http::handlers::conversations;
use crate::models::{Conversation, ConversationKind, Participant, ParticipantRole, User};

#[laravel::input]
#[validate(authenticated)]
pub struct StartDirectConversation {
    #[validate(required, exists(User::id))]
    pub recipient_id: u64,
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StartDirectConversation>,
) -> laravel::Result<Redirect> {
    if form.recipient_id == user.id {
        invalid!(recipient_id => "Bạn không thể tạo cuộc trò chuyện riêng với chính mình.");
    }

    let direct_key = Conversation::direct_key_for(user.id, form.recipient_id);

    if let Some(existing) = Conversation::first_where(Conversation::direct_key.eq(&direct_key)).await? {
        return Ok(redirect!(conversations::show, &existing));
    }

    let now = laravel::now();
    let conversation = create!(Conversation {
        kind: ConversationKind::Direct,
        direct_key: Some(&direct_key),
        avatar_color: user.theme_color,
        created_by_id: Some(user.id),
        last_message_at: Some(now.clone()),
    })
    .await?;

    conversation
        .participants()
        .attach((
            &user,
            joined!(Participant {
                role: ParticipantRole::Member,
                last_read_at: &now,
            }),
        ))
        .await?;

    conversation
        .participants()
        .attach((
            form.recipient_id,
            joined!(Participant {
                role: ParticipantRole::Member,
                last_read_at: None,
            }),
        ))
        .await?;

    Ok(redirect!(conversations::show, &conversation))
}
