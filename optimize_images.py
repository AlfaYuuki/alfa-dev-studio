from pathlib import Path
from PIL import Image, ImageOps
import csv

ROOT = Path(__file__).resolve().parent

IMAGE_GROUPS = {
    "Project SceenShots": {
        "max_width": 1920,
        "quality": 86,
    },
    "Images of the Peoples Behind the Projects": {
        "max_width": 1400,
        "quality": 84,
    },
}

IMAGE_ROOT = ROOT / "assets" / "images"
REPORT = ROOT / "image-optimization-report.csv"

results = []

for folder_name, settings in IMAGE_GROUPS.items():
    folder = IMAGE_ROOT / folder_name

    if not folder.exists():
        print(f"[MISSING] {folder}")
        continue

    for source in sorted(folder.glob("*.png")):
        destination = source.with_suffix(".webp")

        try:
            with Image.open(source) as original:
                image = ImageOps.exif_transpose(original)
                image.load()

                original_dimensions = image.size

                if image.width > settings["max_width"]:
                    new_height = round(
                        image.height * settings["max_width"] / image.width
                    )
                    image = image.resize(
                        (settings["max_width"], new_height),
                        Image.Resampling.LANCZOS,
                    )

                if image.mode not in ("RGB", "RGBA"):
                    image = image.convert(
                        "RGBA" if "transparency" in image.info else "RGB"
                    )

                save_options = {
                    "format": "WEBP",
                    "quality": settings["quality"],
                    "method": 6,
                }

                if "icc_profile" in original.info:
                    save_options["icc_profile"] = original.info["icc_profile"]

                image.save(destination, **save_options)

            original_size = source.stat().st_size
            optimized_size = destination.stat().st_size
            savings = (1 - optimized_size / original_size) * 100

            results.append({
                "file": source.name,
                "original_bytes": original_size,
                "webp_bytes": optimized_size,
                "savings_percent": round(savings, 2),
                "original_dimensions": original_dimensions,
                "optimized_dimensions": image.size,
                "webp": str(destination.relative_to(ROOT)),
            })

            print(
                f"[OK] {source.name}: "
                f"{original_size / 1024:.1f} KB -> "
                f"{optimized_size / 1024:.1f} KB "
                f"({savings:.1f}% smaller)"
            )

        except Exception as error:
            print(f"[ERROR] {source}: {error}")

with REPORT.open("w", newline="", encoding="utf-8") as file:
    writer = csv.DictWriter(file, fieldnames=[
        "file",
        "original_bytes",
        "webp_bytes",
        "savings_percent",
        "original_dimensions",
        "optimized_dimensions",
        "webp",
    ])
    writer.writeheader()
    writer.writerows(results)

print(f"\nCompleted: {len(results)} images processed.")
print(f"Report: {REPORT}")
