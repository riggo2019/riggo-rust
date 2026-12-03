use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use laravel::storage;

use crate::models::{ThemeColor, ThemeMode, User};

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateProfile {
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
        unique(User::username, ignore = user)
    )]
    pub username: String,
    #[transform(lowercase)]
    #[validate(bail, required, email, max_length(255), unique(User::email, ignore = user))]
    pub email: String,
    #[validate(max_length(280))]
    pub bio: Option<String>,
    #[validate(max_length(16))]
    pub status_emoji: Option<String>,
    #[validate(max_length(100))]
    pub status_text: Option<String>,
    #[validate(max_length(255))]
    pub avatar_preset: Option<String>,
    #[validate(image, max_kilobytes(2048))]
    pub avatar: Option<UploadedFile>,
    #[serde(default)]
    pub remove_avatar: bool,
    pub theme_color: ThemeColor,
    pub theme_mode: ThemeMode,
}

pub async fn edit(Authenticated(user): Authenticated<User>) -> Page {
    inertia::render("Settings/Profile", props! { profile => user })
}

pub async fn update(
    Authenticated(mut user): Authenticated<User>,
    Valid(form): Valid<UpdateProfile>,
) -> laravel::Result<Redirect> {
    let mut avatar_url = user.avatar_url.clone();

    if let Some(upload) = form.avatar {
        delete_previous_local_avatar(avatar_url.as_deref()).await?;
        let stored_path = upload.store("avatars").disk("public").await?;
        avatar_url = Some(format!("/storage/{stored_path}"));
    } else if form.remove_avatar {
        delete_previous_local_avatar(avatar_url.as_deref()).await?;
        avatar_url = None;
    } else if let Some(preset) = form.avatar_preset
        && preset.starts_with("preset:")
    {
        delete_previous_local_avatar(avatar_url.as_deref()).await?;
        avatar_url = Some(preset);
    }

    update!(user {
        name: form.name,
        username: form.username,
        email: form.email,
        bio: form.bio,
        status_emoji: form.status_emoji,
        status_text: form.status_text,
        avatar_url,
        theme_color: form.theme_color,
        theme_mode: form.theme_mode,
    })
    .await?;

    Ok(Redirect::back().with("status", "Đã lưu thông tin cá nhân hóa thành công."))
}

async fn delete_previous_local_avatar(current_url: Option<&str>) -> laravel::Result<()> {
    if let Some(path) = current_url.and_then(|url| url.strip_prefix("/storage/")) {
        storage::disk("public")?.delete(path).await?;
    }

    Ok(())
}
