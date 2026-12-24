
from franchises.models import Franchise

items = [
    ("Himalayan Coffee House", "Food & Beverage", "Premium coffee shop and cafe business opportunity.", 1500000, "Kathmandu, Nepal", "https://images.unsplash.com/photo-1445116572660-236099ec97a0"),
    ("Everest Burger Hub", "Food & Beverage", "Modern burger and fast food restaurant.", 1800000, "Pokhara, Nepal", "https://images.unsplash.com/photo-1568901346375-23c9450c58cd"),
    ("Pizza Palace Nepal", "Food & Beverage", "Pizza restaurant with dine-in and takeaway services.", 2200000, "Lalitpur, Nepal", "https://images.unsplash.com/photo-1513104890138-7c749659a591"),
    ("Sweet Crumbs Bakery", "Food & Beverage", "Bakery and dessert shop franchise.", 1200000, "Kathmandu, Nepal", "https://images.unsplash.com/photo-1509440159596-0249088772ff"),
    ("Momo Station", "Food & Beverage", "Nepali momo and quick-service restaurant.", 900000, "Chitwan, Nepal", "https://images.unsplash.com/photo-1563245372-f21724e3856d"),
    ("EduSpark Academy", "Education", "Modern learning and tutoring center.", 1300000, "Kathmandu, Nepal", "https://images.unsplash.com/photo-1503676260728-1c00da094a0b"),
    ("Bright Future Institute", "Education", "Professional training and skill development center.", 1600000, "Pokhara, Nepal", "https://images.unsplash.com/photo-1524178232363-1fb2b075b655"),
    ("Little Stars Preschool", "Education", "Early childhood learning and preschool business.", 2000000, "Lalitpur, Nepal", "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9"),
    ("BookNest Nepal", "Retail", "Bookstore and educational supplies retail outlet.", 800000, "Kathmandu, Nepal", "https://images.unsplash.com/photo-1507842217343-583bb7270b66"),
    ("Urban Style Fashion", "Fashion", "Contemporary clothing and fashion retail store.", 1700000, "Kathmandu, Nepal", "https://images.unsplash.com/photo-1483985988355-763728e1935b"),
    ("StepUp Footwear", "Fashion", "Footwear and lifestyle accessories retail business.", 1400000, "Biratnagar, Nepal", "https://images.unsplash.com/photo-1542291026-7eec264c27ff"),
    ("Glow Beauty Studio", "Beauty", "Premium beauty salon and personal care services.", 1100000, "Kathmandu, Nepal", "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9"),
    ("Style Lounge Salon", "Beauty", "Modern hair styling and grooming salon.", 950000, "Pokhara, Nepal", "https://images.unsplash.com/photo-1560066984-138dadb4c035"),
    ("FitLife Gym", "Fitness", "Fully equipped fitness and wellness center.", 2500000, "Kathmandu, Nepal", "https://images.unsplash.com/photo-1534438327276-14e5300c3a48"),
    ("Zen Yoga Nepal", "Fitness", "Yoga, meditation and wellness studio.", 1000000, "Lalitpur, Nepal", "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b"),
    ("TechPoint Solutions", "Technology", "Computer accessories and technology retail store.", 1900000, "Kathmandu, Nepal", "https://images.unsplash.com/photo-1519389950473-47ba0277781c"),
    ("Smart Mobile Hub", "Technology", "Smartphone and electronic accessories outlet.", 1600000, "Butwal, Nepal", "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9"),
    ("FreshMart Nepal", "Retail", "Modern grocery and daily essentials store.", 2300000, "Kathmandu, Nepal", "https://images.unsplash.com/photo-1542838132-92c53300491e"),
    ("Organic Valley", "Retail", "Organic food and natural products retail store.", 1250000, "Pokhara, Nepal", "https://images.unsplash.com/photo-1540420773420-3366772f4999"),
    ("Royal Stay Hotels", "Hospitality", "Boutique hotel and hospitality business.", 5000000, "Pokhara, Nepal", "https://images.unsplash.com/photo-1566073771259-6a8506099945"),
    ("Explore Nepal Travels", "Travel", "Travel agency and tour management business.", 1200000, "Kathmandu, Nepal", "https://images.unsplash.com/photo-1488646953014-85cb44e25828"),
    ("PetCare Nepal", "Services", "Pet grooming and pet care service center.", 900000, "Lalitpur, Nepal", "https://images.unsplash.com/photo-1450778869180-41d0601e046e"),
    ("AutoCare Express", "Automotive", "Professional vehicle servicing and maintenance center.", 2100000, "Chitwan, Nepal", "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7"),
    ("HomeSpace Interiors", "Services", "Interior design and home furnishing business.", 1800000, "Kathmandu, Nepal", "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0"),
    ("HealthPlus Pharmacy", "Healthcare", "Healthcare and pharmacy retail opportunity.", 3000000, "Biratnagar, Nepal", "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d"),
]

for name, category, description, investment, location, image in items:
    Franchise.objects.update_or_create(
        name=name,
        defaults={
            "category": category,
            "description": description,
            "investment": investment,
            "location": location,
            "image": image,
            "contact_email": "info@franchisenepal.example",
            "is_active": True,
        }
    )

print("Successfully added or updated 25 sample franchises!")
