use laravel::broadcast::{Channels, Member};
use laravel::prelude::*;
use serde_json::json;

use crate::models::{Conversation, User, UserSummary};

pub fn routes(channel: &mut Channels) {
    channel.presence("chat", chat_presence);
    channel.presence("conversations.{conversation}", conversation_presence);
    channel.private("users.{user_id}", user_private);
}

async fn chat_presence(Authenticated(user): Authenticated<User>) -> laravel::Result<Option<Member>> {
    let summary = UserSummary::from(&user);

    Ok(Some(Member::new(user.id.to_string(), json!(summary))?))
}

async fn conversation_presence(
    conversation: Conversation,
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Option<Member>> {
    let is_member = conversation
        .participants()
        .query()
        .filter(User::id.eq(user.id))
        .exists()
        .await?;

    if !is_member {
        return Ok(None);
    }

    let summary = UserSummary::from(&user);

    Ok(Some(Member::new(user.id.to_string(), json!(summary))?))
}

async fn user_private(Params(user_id): Params<u64>, Authenticated(user): Authenticated<User>) -> bool {
    user.id == user_id
}
