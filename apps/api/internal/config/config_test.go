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
