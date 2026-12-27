from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]


def save_webp(source: Path, destination: Path, max_size: tuple[int, int], quality: int) -> None:
    destination.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(source) as image:
        image = image.convert("RGBA") if "A" in image.getbands() or image.mode in {"P", "LA"} else image.convert("RGB")
        image.thumbnail(max_size, Image.Resampling.LANCZOS)
        image.save(destination, "WEBP", quality=quality, method=6)
        print(f"{source.name} -> {destination.relative_to(ROOT)} {destination.stat().st_size}B {image.size}")


def save_png(source: Path, destination: Path, size: tuple[int, int]) -> None:
    destination.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(source) as image:
        image = image.convert("RGBA")
        image.thumbnail(size, Image.Resampling.LANCZOS)
        canvas = Image.new("RGBA", size, (0, 0, 0, 0))
        offset = ((size[0] - image.size[0]) // 2, (size[1] - image.size[1]) // 2)
        canvas.paste(image, offset)
        canvas.save(destination, "PNG", optimize=True)
        print(f"{source.name} -> {destination.relative_to(ROOT)} {destination.stat().st_size}B {size}")


def main() -> None:
    public_images = ROOT / "public" / "images"
    save_webp(public_images / "lingora-hero-bird.jpg", public_images / "lingora-hero-bird.webp", (960, 720), 76)
    save_webp(public_images / "lingora-bird-mascot.jpg", public_images / "lingora-bird-mascot.webp", (96, 96), 78)
    save_webp(public_images / "lingora-bird-mascot.jpg", public_images / "lingora-bird-mascot-large.webp", (480, 480), 86)
    save_webp(public_images / "lingora-profile-female.jpg", public_images / "lingora-profile-female.webp", (128, 128), 78)
    save_webp(public_images / "lingora-profile-male.jpg", public_images / "lingora-profile-male.webp", (128, 128), 78)

    for source in sorted((public_images / "alphabet").glob("*.png")):
        save_webp(source, source.with_suffix(".webp"), (96, 96), 80)

    assets = ROOT / "src" / "assets" / "images"
    save_webp(assets / "chapter-arabic-learning.png", assets / "chapter-arabic-learning.webp", (160, 160), 78)
    save_webp(assets / "chapter-harakatlar.png", assets / "chapter-harakatlar.webp", (160, 160), 78)
    save_webp(assets / "chapter-duas.png", assets / "chapter-duas.webp", (160, 160), 78)

    logo = ROOT / "public" / "logo.png"
    save_png(logo, ROOT / "public" / "favicon.png", (32, 32))
    save_png(logo, ROOT / "public" / "apple-touch-icon.png", (180, 180))
    save_webp(logo, ROOT / "public" / "logo.webp", (240, 240), 80)


if __name__ == "__main__":
    main()
