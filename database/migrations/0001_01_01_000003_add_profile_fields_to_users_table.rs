use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("users", |table| {
            table.after("name", |table| {
                table.string("username").length(32).unique();
            });
            table.after("remember_token", |table| {
                table.string("avatar_url").nullable();
                table.string("bio").length(280).nullable();
                table.string("status_emoji").length(16).nullable();
                table.string("status_text").length(100).nullable();
                table.string("theme_color").length(24).default("indigo");
                table.string("theme_mode").length(16).default("dark");
            });
        })
        .await
}
