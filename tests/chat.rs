use app::events::{ConversationUpdated, MessageDeleted, MessageSent};
use app::models::{Conversation, ConversationKind, Message, User};
use laravel::broadcast;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_are_redirected_to_login_from_chat(app: Application) {
    app.get("/chat").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn direct_conversations_are_deduplicated_and_isolated(app: Application) -> laravel::Result<()> {
    let alice = User::factory().create().await?;
    let bob = User::factory().create().await?;
    let outsider = User::factory().create().await?;

    app.post("/direct-conversations")
        .acting_as(&alice)
        .form([("recipient_id", bob.id.to_string())])
        .await
        .assert_redirect();

    let first_count = Conversation::query().count().await?;
    assert_eq!(first_count, 1);

    app.post("/direct-conversations")
        .acting_as(&bob)
        .form([("recipient_id", alice.id.to_string())])
        .await
        .assert_redirect();

    assert_eq!(Conversation::query().count().await?, 1);

    let conversation = Conversation::query().first_or_fail().await?;
    assert_eq!(conversation.kind, ConversationKind::Direct);

    app.get(format!("/chat/{}", conversation.id))
        .acting_as(&outsider)
        .await
        .assert_not_found();

    app.post(format!("/conversations/{}/messages", conversation.id))
        .acting_as(&outsider)
        .form([("body", "Sneaky message")])
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test]
async fn sending_and_deleting_messages_broadcasts_realtime_events(app: Application) -> laravel::Result<()> {
    let alice = User::factory().create().await?;
    let bob = User::factory().create().await?;
    let carol = User::factory().create().await?;
    let broadcasts = broadcast::fake();

    app.post("/conversations")
        .acting_as(&alice)
        .json(serde_json::json!({
            "name": "Nhóm Rust Việt Nam",
            "description": "Thảo luận Laravel Rust",
            "avatar_color": "violet",
            "member_ids": [bob.id, carol.id],
        }))
        .await
        .assert_redirect();

    let group = Conversation::first_where(Conversation::name.eq("Nhóm Rust Việt Nam"))
        .await?
        .expect("group conversation should exist");

    app.post(format!("/conversations/{}/messages", group.id))
        .acting_as(&alice)
        .form([("body", "Chào cả nhóm nhé!")])
        .await
        .assert_redirect();

    let sent_message = Message::first_where(Message::conversation_id.eq(group.id))
        .await?
        .expect("message should be stored");
    assert_eq!(sent_message.body, "Chào cả nhóm nhé!");

    broadcasts.assert_broadcasted_where::<MessageSent>(|event| {
        event.channels == [format!("presence-conversations.{}", group.id)]
            && event.payload["message"]["body"] == "Chào cả nhóm nhé!"
    });

    broadcasts.assert_broadcasted_times::<ConversationUpdated>(4);

    app.delete(format!("/messages/{}", sent_message.id))
        .acting_as(&bob)
        .await
        .assert_forbidden();

    app.delete(format!("/messages/{}", sent_message.id))
        .acting_as(&alice)
        .await
        .assert_redirect();

    assert!(Message::find(sent_message.id).await?.is_none());
    broadcasts.assert_broadcasted::<MessageDeleted>();

    Ok(())
}
