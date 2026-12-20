package config

import (
	"testing"

	"github.com/stretchr/testify/require"
)

func TestDeriveDirectURL(t *testing.T) {
	pooled := "postgresql://u:p@ep-late-sun-abc123-pooler.c-9.eu-central-1.aws.neon.tech/neondb?sslmode=require"
	require.Equal(t, "postgresql://u:p@ep-late-sun-abc123.c-9.eu-central-1.aws.neon.tech/neondb?sslmode=require", DeriveDirectURL(pooled))
	local := "postgres://cosmetics:cosmetics@127.0.0.1:5432/cosmetics_dev?sslmode=disable"
	require.Equal(t, local, DeriveDirectURL(local))
}

func TestStoreConfiguration(t *testing.T) {
	c := Config{DatabaseURL: "postgres://localhost/shop", JWTSecret: "12345678901234567890123456789012", BotMode: "off", StorageDriver: "local"}
	require.NoError(t, c.Validate())
	c.Env = "production"
	c.CORSOrigins = []string{"https://shop.example"}
	require.ErrorContains(t, c.Validate(), "Telegram login")
	c.BotMode = "polling"
	c.TelegramToken = "test"
	c.StorageDriver = "s3"
	c.S3 = S3Config{Endpoint: "https://storage.example", PublicBaseURL: "https://images.example", PublicBucket: "images", PrivateBucket: "images", AccessKey: "key", SecretKey: "secret"}
	require.ErrorContains(t, c.Validate(), "separate")
	c.S3.PrivateBucket = "receipts"
	require.NoError(t, c.Validate())
}
