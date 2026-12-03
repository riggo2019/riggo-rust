use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{Conversation, User, UserSummary};

#[model]
pub struct Message {
    pub id: u64,
    pub conversation_id: u64,
    pub user_id: u64,
    pub reply_to_id: Option<u64>,
    pub body: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub conversation: BelongsTo<Conversation>,
    #[belongs_to(foreign_key = "user_id")]
    pub sender: BelongsTo<User>,
    #[belongs_to(foreign_key = "reply_to_id")]
    pub reply_to: BelongsTo<Option<Message>>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct ReplyPreview {
    pub id: u64,
    pub body: String,
    pub sender_name: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct MessagePayload {
    pub id: u64,
    pub conversation_id: u64,
    pub body: String,
    pub created_at: Timestamp,
    pub sender: UserSummary,
    pub reply_to: Option<ReplyPreview>,
}

pub struct MessagePolicy;

#[policy]
impl MessagePolicy {
    pub fn delete(user: &User, message: &Message) -> bool {
        user.id == message.user_id
    }
}

#[factory(Message)]
pub struct MessageFactory;

impl MessageFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Message> {
        create!(Message {
            conversation: Conversation::factory(),
            sender: User::factory(),
            body: fake.sentence(),
        })
    }
}
