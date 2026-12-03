use laravel::auth::{Access, policy};
use laravel::model::{BelongsTo, BelongsToMany, Faker, HasMany, HasOne, IntoCreate, create, factory, join_row, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{Message, ThemeColor, User};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum ConversationKind {
    Direct,
    Group,
}

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum ParticipantRole {
    Owner,
    #[default]
    Member,
}

#[join_row(table = "conversation_user")]
pub struct Participant {
    #[default]
    pub role: ParticipantRole,
    pub last_read_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct Conversation {
    pub id: u64,
    pub kind: ConversationKind,
    pub direct_key: Option<String>,
    pub name: Option<String>,
    pub description: Option<String>,
    #[default]
    pub avatar_color: ThemeColor,
    pub created_by_id: Option<u64>,
    pub last_message_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to(foreign_key = "created_by_id")]
    pub creator: BelongsTo<Option<User>>,
    #[belongs_to_many]
    pub participants: BelongsToMany<User, Participant>,
    #[has_many]
    pub messages: HasMany<Message>,
    #[has_one(latest_of_many)]
    pub latest_message: HasOne<Option<Message>>,
}

impl Conversation {
    pub fn direct_key_for(first_user_id: u64, second_user_id: u64) -> String {
        let (low, high) = if first_user_id <= second_user_id {
            (first_user_id, second_user_id)
        } else {
            (second_user_id, first_user_id)
        };

        format!("{low}:{high}")
    }
}

pub struct ConversationPolicy;

#[policy]
impl ConversationPolicy {
    pub async fn view(user: &User, conversation: &Conversation) -> laravel::Result<Access> {
        let is_member = conversation
            .participants()
            .query()
            .filter(User::id.eq(user.id))
            .exists()
            .await?;

        if is_member {
            Ok(Access::allow())
        } else {
            Ok(Access::deny_as_not_found())
        }
    }
}

#[factory(Conversation)]
pub struct ConversationFactory;

impl ConversationFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Conversation> {
        create!(Conversation {
            kind: ConversationKind::Group,
            name: Some(fake.words(3)),
            description: Some(fake.sentence()),
            avatar_color: ThemeColor::Indigo,
            last_message_at: Some(laravel::now()),
        })
    }
}
