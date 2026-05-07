/**
 * Constants for preferences modal
 */

export const MAX_DAILY_POSTS_LIMIT = 3;

export const CONTENT_TYPE_OPTIONS = [
  { value: "Fitness", label: "Fitness" },
  { value: "Technology", label: "Technology" },
  { value: "Travel", label: "Travel" },
  { value: "Food", label: "Food" },
  { value: "Fashion", label: "Fashion" },
  { value: "Health", label: "Health" },
  { value: "Business", label: "Business" },
  { value: "Education", label: "Education" },
  { value: "Entertainment", label: "Entertainment" },
  { value: "Other", label: "Other" },
];

export const SUB_CONTENT_OPTIONS: Record<
  string,
  Array<{ value: string; label: string }>
> = {
  Fitness: [
    { value: "Weightloss", label: "Weight Loss" },
    { value: "Fatloss", label: "Fat Loss" },
    { value: "Diet", label: "Diet" },
    { value: "Bodybuilding", label: "Bodybuilding" },
    { value: "Cardio", label: "Cardio" },
    { value: "Strength", label: "Strength Training" },
    { value: "Yoga", label: "Yoga" },
    { value: "Crossfit", label: "CrossFit" },
    { value: "Other", label: "Other" },
  ],
  Technology: [
    { value: "AI", label: "Artificial Intelligence" },
    { value: "Programming", label: "Programming" },
    { value: "Gadgets", label: "Gadgets" },
    { value: "Apps", label: "Apps" },
    { value: "Gaming", label: "Gaming" },
    { value: "Cybersecurity", label: "Cybersecurity" },
    { value: "Other", label: "Other" },
  ],
  Travel: [
    { value: "Adventure", label: "Adventure" },
    { value: "Budget", label: "Budget Travel" },
    { value: "Luxury", label: "Luxury Travel" },
    { value: "Solo", label: "Solo Travel" },
    { value: "Family", label: "Family Travel" },
    { value: "Other", label: "Other" },
  ],
  Food: [
    { value: "Recipes", label: "Recipes" },
    { value: "Restaurants", label: "Restaurant Reviews" },
    { value: "Healthy", label: "Healthy Eating" },
    { value: "Baking", label: "Baking" },
    { value: "Vegan", label: "Vegan" },
    { value: "Other", label: "Other" },
  ],
  Fashion: [
    { value: "Streetwear", label: "Streetwear" },
    { value: "Luxury", label: "Luxury Fashion" },
    { value: "Sustainable", label: "Sustainable Fashion" },
    { value: "Vintage", label: "Vintage" },
    { value: "DIY", label: "DIY Fashion" },
    { value: "Other", label: "Other" },
  ],
  Health: [
    { value: "Mental", label: "Mental Health" },
    { value: "Nutrition", label: "Nutrition" },
    { value: "Medical", label: "Medical" },
    { value: "Wellness", label: "Wellness" },
    { value: "Prevention", label: "Prevention" },
    { value: "Other", label: "Other" },
  ],
  Business: [
    { value: "Startup", label: "Startups" },
    { value: "Marketing", label: "Marketing" },
    { value: "Finance", label: "Finance" },
    { value: "Leadership", label: "Leadership" },
    { value: "Productivity", label: "Productivity" },
    { value: "Other", label: "Other" },
  ],
  Education: [
    { value: "Online", label: "Online Learning" },
    { value: "Skills", label: "Skill Development" },
    { value: "Academic", label: "Academic" },
    { value: "Professional", label: "Professional Development" },
    { value: "Languages", label: "Language Learning" },
    { value: "Other", label: "Other" },
  ],
  Entertainment: [
    { value: "Movies", label: "Movies" },
    { value: "Music", label: "Music" },
    { value: "Books", label: "Books" },
    { value: "TV", label: "TV Shows" },
    { value: "Celebrity", label: "Celebrity News" },
    { value: "Other", label: "Other" },
  ],
};

export const POST_TYPE_OPTIONS = [
  { value: "Text", label: "Text Posts", disabled: false },
  { value: "Image", label: "Image Posts", disabled: false },
  { value: "Video", label: "Video Posts", disabled: true },
  { value: "Quote", label: "Quotes", disabled: true },
  { value: "Poll", label: "Polls", disabled: true },
];

export const PLATFORM_OPTIONS = [
  { value: "Facebook", label: "Facebook", disabled: false },
  { value: "Instagram", label: "Instagram", disabled: false },
  { value: "Twitter", label: "Twitter", disabled: true },
  { value: "LinkedIn", label: "LinkedIn", disabled: true },
];

export const LANGUAGE_OPTIONS = [
  { value: "English", label: "English" },
  { value: "Spanish", label: "Spanish" },
  { value: "French", label: "French" },
  { value: "German", label: "German" },
  { value: "Italian", label: "Italian" },
];
