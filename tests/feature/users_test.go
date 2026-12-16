package feature_test

import (
	"testing"
	"uuid"

	"app/database/factories"
	"app/tests"
)

func TestEachNewUserGetsItsOwnUUID(t *testing.T) {
	client := tests.New(t)

	users := client.CreateMany(2, factories.User)

	if users[0].Uuid == uuid.Nil() || users[1].Uuid == uuid.Nil() {
		t.Fatal("expected new users to get a UUID")
	}
	if users[0].Uuid == users[1].Uuid {
		t.Errorf("expected different UUIDs, both were %s", users[0].Uuid)
	}
}
