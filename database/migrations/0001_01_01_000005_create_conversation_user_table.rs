use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("conversation_user", |table| {
            table
                .foreign_id("conversation_id")
                .constrained()
                .cascade_on_delete();
            table
                .foreign_id("user_id")
                .constrained()
                .cascade_on_delete();
            table.string("role").length(16).default("member");
            table.timestamp("last_read_at").nullable();
            table.timestamps();

            table.unique(["conversation_id", "user_id"]);
            table.index(["user_id", "last_read_at"]);
        })
        .await
}
