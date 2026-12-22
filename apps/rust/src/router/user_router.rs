use axum::Json;
use axum::extract::State;
use axum::http::StatusCode;
use sqlx::PgPool;


use crate::models::user::User;
use crate::schema::user::{CreateUserRequest, CreateUserResponse};

pub async fn create_user_handler(
    State(pool): State<PgPool>,
    Json(req): Json<CreateUserRequest>,
) -> Result<(StatusCode, Json<CreateUserResponse>), (StatusCode, String)> {
    let user = User::create(
        &pool,
        &req.google_id,
        &req.email,
        req.github_user_id.as_deref(),
        req.name.as_deref(),
        req.phone.as_deref(),
    )
    .await
    .map_err(map_db_error)?;
    Ok((StatusCode::CREATED, Json(user.into())))
}
fn map_db_error(e: sqlx::Error) -> (StatusCode, String) {
    if let sqlx::Error::Database(db_err) = &e {
        // Postgres unique_violation SQLSTATE = 23505
        if db_err.code().as_deref() == Some("23505") {
            return (
                StatusCode::CONFLICT,
                "user with that googleId/email already exists".into(),
            );
        }
    }
    (StatusCode::INTERNAL_SERVER_ERROR, e.to_string())
}
