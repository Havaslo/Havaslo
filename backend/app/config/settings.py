from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=(".env", "../.env"), extra="ignore")

    app_name: str = "Vite React FastAPI App"
    app_url: str = "http://localhost:8000"

    db_host: str = "localhost"
    db_port: int = 5432
    db_database: str = "app"
    db_username: str = "app"
    db_password: str = ""

    mail_host: str = "mailpit"
    mail_port: int = 1025
    mail_username: str = ""
    mail_password: str = ""
    mail_from_address: str = "noreply@example.com"
    mail_from_name: str = "Vite React FastAPI App"

    log_level: str = "INFO"
    project_uuid: str = ""
    yandex_maps_api_key: str = ""
    yandex_maps_api_key_new: str = ""
    datanewton_api_key: str = ""
    datanewton_suggest_api_key: str = ""

    @property
    def active_yandex_maps_api_key(self) -> str:
        return self.yandex_maps_api_key_new or self.yandex_maps_api_key

    @property
    def database_url(self) -> str:
        return (
            f"postgresql://{self.db_username}:{self.db_password}"
            f"@{self.db_host}:{self.db_port}/{self.db_database}"
        )


settings = Settings()


def reload_settings() -> Settings:
    global settings
    settings = Settings()
    return settings
