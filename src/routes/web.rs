use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

use crate::http::handlers::{
    conversation_reads, conversations, direct_conversations, messages, passwords, profiles, registrations, sessions,
    welcome,
};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", sessions::create);
        route.post("/login", sessions::store);
        route.get("/register", registrations::create);
        route.post("/register", registrations::store);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", sessions::destroy);

        route.get("/chat", conversations::index);
        route.get("/chat/{conversation}", conversations::show);
        route.post("/conversations", conversations::store);
        route.post("/direct-conversations", direct_conversations::store);
        route.post("/conversations/{conversation}/messages", messages::store);
        route.post("/conversations/{conversation}/read", conversation_reads::store);
        route.delete("/messages/{message}", messages::destroy);

        route.get("/settings/profile", profiles::edit);
        route.patch("/settings/profile", profiles::update);
        route.put("/settings/password", passwords::update);
    });

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
