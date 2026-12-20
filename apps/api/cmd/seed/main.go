// Command seed fills a DEVELOPMENT database with demo categories and products (sample photos).
// It refuses to run when APP_ENV=production.
package main

import (
	"context"
	"embed"
	"fmt"
	"log"
	"time"

	"github.com/joho/godotenv"

	"github.com/codersirojiddin/cosmetics/apps/api/internal/app"
	"github.com/codersirojiddin/cosmetics/apps/api/internal/config"
	"github.com/codersirojiddin/cosmetics/apps/api/internal/db"
	"github.com/codersirojiddin/cosmetics/apps/api/internal/service"
)

//go:embed images/*.jpg
var photos embed.FS

func main() {
	_ = godotenv.Load()
	cfg, err := config.Load()
	if err != nil {
		log.Fatal(err)
	}
	if cfg.IsProd() {
		log.Fatal("refusing to seed a production database")
	}
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Minute)
	defer cancel()
	pool, err := db.Connect(ctx, cfg.DatabaseURL)
	if err != nil {
		log.Fatal(err)
	}
	defer pool.Close()
	a, err := app.New(cfg, pool, app.Options{})
	if err != nil {
		log.Fatal(err)
	}
	owner, err := a.Store.UpsertTelegramUser(ctx, 1, "Demo", "Owner", "demo_owner", true)
	if err != nil {
		log.Fatal(err)
	}
	svc := a.Services
	img := func(index int, kind string) string {
		data, err := photos.ReadFile(fmt.Sprintf("images/%d.jpg", index))
		if err != nil {
			log.Fatal(err)
		}
		v, err := svc.Files.UploadImage(ctx, owner, kind, data)
		if err != nil {
			log.Fatal(err)
		}
		return v.ID
	}
	active := true
	cats := map[string]string{}
	for i, n := range []string{"Yuz parvarishi", "Makiyaj", "Soch parvarishi", "Parfyumeriya"} {
		c, err := svc.Catalog.CreateCategory(ctx, owner, service.CategoryInput{Name: n, Position: i, IsActive: &active, ImageID: img([]int{0, 3, 6, 7}[i], "category_image")})
		if err != nil {
			log.Fatalf("category %s: %v", n, err)
		}
		cats[n] = c.ID
	}
	type v = service.VariantInput
	products := []struct {
		cat, name, brand, desc, option string
		new, featured                  bool
		variants                       []v
	}{
		{"Yuz parvarishi", "Hyaluron Serum", "Lumi", "Chuqur namlantiruvchi **serum**.\n\n- Teriga yengil singadi\n- Kunduzi ham, kechqurun ham ishlatiladi", "Hajm", true, false,
			[]v{{Label: "30 ml", Price: 185000, OldPrice: i64(220000), Stock: 12}, {Label: "50 ml", Price: 265000, Stock: 8}}},
		{"Yuz parvarishi", "Kunduzgi krem SPF 30", "Lumi", "Quyoshdan himoya qiluvchi yengil krem.", "", false, true, []v{{Price: 149000, Stock: 20}}},
		{"Yuz parvarishi", "Tozalovchi gel", "Pure", "Yumshoq tozalovchi gel, har kuni uchun.", "", true, false, []v{{Price: 89000, Stock: 30}}},
		{"Makiyaj", "Matte lab bo'yog'i", "Rouge", "Uzoq saqlanuvchi mat lab bo'yog'i.", "Tus", false, true,
			[]v{{Label: "Rose", Price: 120000, Stock: 15}, {Label: "Nude", Price: 120000, Stock: 10}, {Label: "Berry", Price: 120000, Stock: 0}}},
		{"Makiyaj", "Tush (mascara)", "Rouge", "Hajm va uzunlik beruvchi tush.", "", true, false, []v{{Price: 98000, Stock: 25}}},
		{"Soch parvarishi", "Tiklovchi soch maskasi", "Silk", "Shikastlangan sochlar uchun chuqur parvarish.", "Hajm", false, true,
			[]v{{Label: "250 ml", Price: 135000, Stock: 14}, {Label: "500 ml", Price: 215000, Stock: 6}}},
		{"Soch parvarishi", "Argan yog'i", "Silk", "Sochga yaltiroqlik beruvchi yog'.", "", true, false, []v{{Price: 110000, Stock: 18}}},
		{"Parfyumeriya", "Eau de Parfum «Gul»", "Maison", "Gul va sandal daraxti hidi.", "Hajm", false, true,
			[]v{{Label: "50 ml", Price: 420000, Stock: 7}, {Label: "100 ml", Price: 690000, Stock: 4}}},
	}
	for i, p := range products {
		_, err := svc.Catalog.CreateProduct(ctx, owner, service.ProductInput{CategoryID: cats[p.cat], Name: p.name, Brand: p.brand, Description: p.desc,
			OptionLabel: p.option, Status: "active", IsNew: p.new, IsFeatured: p.featured, ImageIDs: []string{img(i, "product_image")}, Variants: p.variants})
		if err != nil {
			log.Fatalf("product %s: %v", p.name, err)
		}
		log.Printf("created %s", p.name)
	}
	log.Printf("done: %d categories, %d products", len(cats), len(products))
}

func i64(n int64) *int64 { return &n }
