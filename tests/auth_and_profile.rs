use app::models::{ThemeColor, ThemeMode, User};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn users_can_register_with_personalized_profile_and_login_by_username(app: Application) -> laravel::Result<()> {
    let register_response = app
        .post("/register")
        .form([
            ("name", "Nguyễn Minh Khôi"),
            ("username", "Minh_Khoi"),
            ("email", "MinhKhoi@Example.com"),
            ("password", "password123"),
            ("password_confirmation", "password123"),
            ("bio", "Yêu thích Rust và hệ thống thời gian thực"),
            ("status_emoji", "🚀"),
            ("status_text", "Đang code Laravel Rust"),
            ("theme_color", "emerald"),
            ("theme_mode", "light"),
        ])
        .await;

    register_response.assert_redirect_to("/chat").assert_authenticated();

    let created = User::first_where(User::username.eq("minh_khoi"))
        .await?
        .expect("registered user should exist");

    assert_eq!(created.email, "minhkhoi@example.com");
    assert_eq!(created.theme_color, ThemeColor::Emerald);
    assert_eq!(created.theme_mode, ThemeMode::Light);
    assert_eq!(created.status_emoji.as_deref(), Some("🚀"));

    let login_response = app
        .post("/login")
        .form([("email", "@minh_khoi"), ("password", "password123")])
        .await;

    login_response
        .assert_redirect_to("/chat")
        .assert_authenticated_as(&created);

    Ok(())
}

#[laravel::test]
async fn login_rejects_invalid_credentials(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() {
        username: "lan_anh",
        password: "correct-password",
    })
    .await?;

    app.post("/login")
        .form([("email", user.email.as_str()), ("password", "wrong-password")])
        .await
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn users_can_customize_profile_and_preset_avatar(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.patch("/settings/profile")
        .acting_as(&user)
        .form([
            ("name", "Trần Bảo Ngọc"),
            ("username", "bao_ngoc"),
            ("email", "baongoc@example.com"),
            ("bio", "Product Designer"),
            ("status_emoji", "🎧"),
            ("status_text", "Đang nghe nhạc Lo-fi"),
            ("avatar_preset", "preset:fox"),
            ("theme_color", "rose"),
            ("theme_mode", "dark"),
        ])
        .await
        .assert_redirect();

    let refreshed = User::find_or_fail(user.id).await?;
    assert_eq!(refreshed.name, "Trần Bảo Ngọc");
    assert_eq!(refreshed.username, "bao_ngoc");
    assert_eq!(refreshed.avatar_url.as_deref(), Some("preset:fox"));
    assert_eq!(refreshed.theme_color, ThemeColor::Rose);

    Ok(())
}
