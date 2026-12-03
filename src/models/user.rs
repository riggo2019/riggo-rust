use laravel::auth::{Authenticatable, RememberToken};
use laravel::hash::PasswordHash;
use laravel::model::{BelongsToMany, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{Conversation, Message, Participant};

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum ThemeColor {
    #[default]
    Indigo,
    Emerald,
    Rose,
    Amber,
    Violet,
    Cyan,
}

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum ThemeMode {
    Light,
    #[default]
    Dark,
    System,
}

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: u64,
    pub name: String,
    pub username: String,
    pub email: String,
    pub email_verified_at: Option<Timestamp>,
    #[serde(skip)]
    pub password: PasswordHash,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    pub avatar_url: Option<String>,
    pub bio: Option<String>,
    pub status_emoji: Option<String>,
    pub status_text: Option<String>,
    #[default]
    pub theme_color: ThemeColor,
    #[default]
    pub theme_mode: ThemeMode,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to_many]
    pub conversations: BelongsToMany<Conversation, Participant>,
    #[has_many]
    pub messages: HasMany<Message>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct UserSummary {
    pub id: u64,
    pub name: String,
    pub username: String,
    pub avatar_url: Option<String>,
    pub bio: Option<String>,
    pub status_emoji: Option<String>,
    pub status_text: Option<String>,
    pub theme_color: ThemeColor,
}

impl From<&User> for UserSummary {
    fn from(user: &User) -> Self {
        Self {
            id: user.id,
            name: user.name.clone(),
            username: user.username.clone(),
            avatar_url: user.avatar_url.clone(),
            bio: user.bio.clone(),
            status_emoji: user.status_emoji.clone(),
            status_text: user.status_text.clone(),
            theme_color: user.theme_color,
        }
    }
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        let raw_username = fake
            .unique()
            .user_name()
            .to_lowercase()
            .chars()
            .map(|ch| {
                if ch.is_ascii_alphanumeric() || ch == '_' {
                    ch
                } else {
                    '_'
                }
            })
            .take(28)
            .collect::<String>();

        create!(User {
            name: fake.name(),
            username: raw_username,
            email: fake.unique().email().to_lowercase(),
            email_verified_at: laravel::now(),
            password: "password",
            theme_color: ThemeColor::Indigo,
            theme_mode: ThemeMode::Dark,
        })
    }

    pub fn unverified(self) -> Self {
        self.state(|user, _| user.email_verified_at(None::<Timestamp>))
    }
}
