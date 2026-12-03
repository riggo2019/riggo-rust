use laravel::event::Event;

use crate::models::{MessagePayload, UserSummary};

#[derive(Clone, Debug, Event)]
#[event(broadcast(presence = "conversations.{conversation_id}", immediately))]
pub struct MessageSent {
    pub conversation_id: u64,
    pub message: MessagePayload,
}

#[derive(Clone, Debug, Event)]
#[event(broadcast(presence = "conversations.{conversation_id}", immediately))]
pub struct MessageDeleted {
    pub conversation_id: u64,
    pub message_id: u64,
}

#[derive(Clone, Debug, Event)]
#[event(broadcast(private = "users.{recipient_id}", immediately))]
pub struct ConversationUpdated {
    #[event(skip)]
    pub recipient_id: u64,
    pub conversation_id: u64,
    pub sender: UserSummary,
    pub preview: String,
    pub updated_at: laravel::time::Timestamp,
}
