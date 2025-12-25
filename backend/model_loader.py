"""
Классификация повреждений автомобиля
Классы: minor, moderate, severe
"""

import torch
from torchvision import models, transforms
from PIL import Image


class DamageClassifier:
    def __init__(self, model_path: str = "models/model.pt"):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"

        self.classes = ["minor", "moderate", "severe"]
        self.class_labels = {
            "minor": "Слабые повреждения",
            "moderate": "Средние повреждения",
            "severe": "Сильные повреждения",
        }

        # === модель (ТОЧНО как при обучении) ===
        self.model = models.resnet18(pretrained=False)
        self.model.fc = torch.nn.Linear(self.model.fc.in_features, 3)
        self.model.load_state_dict(
            torch.load(model_path, map_location=self.device)
        )
        self.model.to(self.device)
        self.model.eval()

        # === preprocessing (как val_transform) ===
        self.transform = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
        ])

    def predict(self, image_path: str) -> dict:
        image = Image.open(image_path).convert("RGB")
        x = self.transform(image).unsqueeze(0).to(self.device)

        with torch.no_grad():
            logits = self.model(x)
            probs = torch.softmax(logits, dim=1)[0]
            idx = probs.argmax().item()

        return {
            "class": self.classes[idx],
            "confidence": round(probs[idx].item(), 3),
            "label": self.class_labels[self.classes[idx]],
        }


# singleton (удобно для FastAPI / Flask)
classifier = DamageClassifier()
