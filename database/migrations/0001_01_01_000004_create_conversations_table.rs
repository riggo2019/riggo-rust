use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("conversations", |table| {
            table.id();
            table.string("kind").length(16);
            table.string("direct_key").length(64).nullable().unique();
            table.string("name").length(120).nullable();
            table.string("description").length(280).nullable();
            table.string("avatar_color").length(24).default("indigo");
            table
                .foreign_id("created_by_id")
                .nullable()
                .references("users")
                .null_on_delete();
            table.timestamp("last_message_at").nullable().index();
            table.timestamps();
        })
        .await
}
