use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Page};
use laravel::model::create;
use laravel::prelude::*;

use crate::http::handlers::conversations;
use crate::models::{ThemeColor, ThemeMode, User};

#[laravel::input]
#[validate(anyone)]
pub struct RegisterAccount {
    #[validate(required, max_length(100))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(
        bail,
        required,
        min_length(3),
        max_length(32),
        alpha_dash,
        ascii,
        unique(User::username)
    )]
    pub username: String,
    #[transform(lowercase)]
    #[validate(bail, required, email, max_length(255), unique(User::email))]
    pub email: String,
    #[validate(required, password, confirmed)]
    pub password: Password,
    #[validate(max_length(280))]
    pub bio: Option<String>,
    #[validate(max_length(16))]
    pub status_emoji: Option<String>,
    #[validate(max_length(100))]
    pub status_text: Option<String>,
    #[serde(default)]
    pub theme_color: ThemeColor,
    #[serde(default)]
    pub theme_mode: ThemeMode,
}

pub async fn create() -> Page {
    inertia::render("Auth/Register", ())
}

pub async fn store(auth: Auth<User>, Valid(form): Valid<RegisterAccount>) -> laravel::Result<Redirect> {
    let user = create!(User {
        name: &form.name,
        username: &form.username,
        email: &form.email,
        email_verified_at: Some(laravel::now()),
        password: &form.password,
        bio: form.bio.as_deref(),
        status_emoji: form.status_emoji.as_deref().or(Some("👋")),
        status_text: form.status_text.as_deref().or(Some("Sẵn sàng trò chuyện")),
        theme_color: form.theme_color,
        theme_mode: form.theme_mode,
    })
    .await?;

    auth.login(&user).remember(true).await?;

    Ok(redirect!(conversations::index))
}
