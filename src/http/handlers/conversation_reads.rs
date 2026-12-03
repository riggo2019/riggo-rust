use laravel::model::joined;
use laravel::prelude::*;

use crate::models::{Conversation, ConversationPolicy, Participant, User};

pub async fn store(conversation: Conversation, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    user.authorize(ConversationPolicy::view, &conversation).await?;

    conversation
        .participants()
        .update_join_row(
            &user,
            joined!(Participant {
                last_read_at: laravel::now(),
            }),
        )
        .await?;

    Ok(Redirect::back())
}
