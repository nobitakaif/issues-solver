from fastapi import FastAPI, APIRouter

app = FastAPI()
router = APIRouter()


@router.get("/user", tags=["user"])
async def user():
    return {
        "name" : "nobitakiaf",
        "password" : "nobita1111"
    }


app.include_router(router=router)

