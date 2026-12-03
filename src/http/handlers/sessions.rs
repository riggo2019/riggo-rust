use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Inertia, Page};
use laravel::prelude::*;
use laravel::rate_limit::{self, Limit};
use laravel::validation::{ValidRequest, invalid};

use crate::http::handlers::conversations;
use crate::models::User;

#[laravel::input]
#[validate(anyone)]
pub struct Login {
    #[transform(lowercase)]
    #[validate(required, max_length(255))]
    pub email: String,
    #[validate(required)]
    pub password: Password,
    #[serde(default)]
    pub remember: bool,
}

#[laravel::auth::page(login)]
pub async fn create() -> Page {
    inertia::render("Auth/Login", ())
}

pub async fn store(auth: Auth<User>, login: ValidRequest<Login>) -> laravel::Result<Redirect> {
    let limit = Limit::per_minute(5);
    let identifier = login.email.trim().trim_start_matches('@').to_lowercase();
    let key = format!("login:{identifier}|{}", login.request().ip());

    rate_limit::check(&key, limit).await??;

    let resolved_email = if login.email.contains('@') && !login.email.trim_start().starts_with('@') {
        identifier.clone()
    } else if let Some(found) = User::first_where(User::username.eq(&identifier)).await? {
        found.email
    } else {
        rate_limit::hit(&key, limit).await?;
        invalid!(email => "Thông tin đăng nhập không chính xác.");
    };

    if let Err(error) = auth
        .attempt(&resolved_email, &login.password)
        .remember(login.remember)
        .await
    {
        rate_limit::hit(&key, limit).await?;
        return Err(error);
    }

    rate_limit::clear(&key).await?;

    Ok(Redirect::intended(conversations::index, ()))
}

pub async fn destroy(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;
    inertia.clear_history();

    Ok(Redirect::to("/login"))
}
