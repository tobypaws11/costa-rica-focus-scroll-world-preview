/*
One evening and the next morning at the guest house. `time` is when the photograph
was taken, read from the camera's own record (29 and 30 April 2023). The page shows
three of them, so the clock runs one way. The sunset carries no record, so no hour.
*/
const photo = (name, ratio, alt, caption, time) => ({ src: `/assets/original/stay-${name}.jpeg`, ratio, alt, caption, time });

export const photos = {
  room: photo("0001", 1.5, "The guest house bedroom with a woven lamp lit and glass doors open to the hills", "The room, and the hillside at its door", "17:04"),
  basin: photo("0007", 1.5, "The private bathroom and shower in the guest house", "Private bathroom and shower"),
  bed: photo("0019", 1.333, "The guest-house bedroom with its large window and balcony", "Bedroom, view and balcony in one quiet space"),
  towels: photo("0022", 1.5, "Fresh towels arranged for guests", "Fresh linens on arrival"),
  rest: photo("0029", 1.5, "The made bed inside the Montanoa guest house", "A simple room designed for rest"),
  hob: photo("0037", 1.5, "The induction cooktop in the kitchenette", "Compact induction cooking"),
  kitchen: photo("0040", 1.333, "The kitchenette with microwave, sink and dining essentials", "Cooking and dining essentials", "17:41"),
  coffee: photo("0053", 1.5, "Coffee equipment provided inside the guest house", "Coffee remains close at hand"),
  balcony: photo("0063", 1.5, "The private balcony overlooking Monteverde at blue hour", "A private balcony in the cloud-forest air"),
  rail: photo("0064", 1.5, "A second balcony view across the surrounding mountains", "The hillside beyond the rail", "17:51"),
  sunset: photo("0079", 1.333, "A dramatic orange sunset seen from the Montanoa property", "Sunset over the distant gulf"),
  morning: photo("0068", 1.333, "The balcony and its chair in clear morning light, with green and gold hills behind", "The same balcony, the next morning", "07:57"),
  ridges: photo("0075", 0.75, "Layered mountain ridges seen from Montanoa", "Mountain layers toward the Pacific"),
  fungus: photo("0070", 1.333, "Bright fungi growing on a tree beside the guest house", "The living forest at the doorstep"),
};

// Small on the page, full size in the viewer.
export const details = ["rest", "bed", "towels", "kitchen", "coffee", "hob", "basin"];

// The viewer steps through them in the order of the page.
export const order = ["balcony", "room", "rail", "sunset", "morning", "ridges", ...details, "fungus"];
