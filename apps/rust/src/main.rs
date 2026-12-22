use axum::Router;
mod router;
use axum::routing::post;
use router::user_router::create_user_handler;
use sqlx::PgPool;
mod models;
mod schema;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>>{
    dotenvy::dotenv().ok();
    let database_url = std::env::var("DATABASE_URL")?;
    let pool = PgPool::connect(&database_url).await?;
    let app = Router::new()
        .route("/", post(create_user_handler)).with_state(pool);

    let listener = tokio::net::TcpListener::bind("0.0.0.0:8080").await?;
    println!();
    println!("server is running on  http://0.0.0.0:8080");
    axum::serve(listener, app).await?;

    Ok(())
}