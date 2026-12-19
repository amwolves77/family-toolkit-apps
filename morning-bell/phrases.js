const PHRASES = [
  {
    "theme": "Curiosity",
    "morning": "Go find one thing today that makes you curious.",
    "after": "What did you come across today that made you curious?"
  },
  {
    "theme": "Belonging",
    "morning": "Remember, you belong there exactly as much as anyone else.",
    "after": "When today did you feel most like you belonged?"
  },
  {
    "theme": "Small wins",
    "morning": "Find one tiny win today. Tiny wins count.",
    "after": "What was your tiny win today?"
  },
  {
    "theme": "Courage",
    "morning": "Be brave enough to ask when you don't understand.",
    "after": "Was there a moment today when you were brave?"
  },
  {
    "theme": "Kindness",
    "morning": "Try to make someone's day a little lighter.",
    "after": "Did you make someone's day a little better today?"
  },
  {
    "theme": "Confidence",
    "morning": "Trust yourself - you usually know more than you think.",
    "after": "When did you trust yourself today?"
  },
  {
    "theme": "Authenticity",
    "morning": "Go be fully, weirdly, wonderfully yourself.",
    "after": "When today did you feel most like yourself?"
  },
  {
    "theme": "Resilience",
    "morning": "If something goes wrong, it's one moment - not your whole day.",
    "after": "Did anything go wrong today, and how did you handle it?"
  },
  {
    "theme": "Connection",
    "morning": "Notice who might need a friendly face today.",
    "after": "Who did you connect with most today?"
  },
  {
    "theme": "Effort",
    "morning": "You don't need a perfect day - just handle the next thing.",
    "after": "What was one thing today that you handled well?"
  },
  {
    "theme": "Self-worth",
    "morning": "I love who you are - not how well today goes.",
    "after": "Was there any moment today when you needed that reminder?"
  },
  {
    "theme": "Inclusion",
    "morning": "Look out for someone who might be feeling left out.",
    "after": "Did you notice anyone who seemed left out today?"
  },
  {
    "theme": "Asking for help",
    "morning": "Asking for help is a strength, not a weakness.",
    "after": "Did you ask for help today, or wish you had?"
  },
  {
    "theme": "Learning",
    "morning": "Being confused is often the first step to learning.",
    "after": "What confused you today that might turn into learning later?"
  },
  {
    "theme": "Independence",
    "morning": "Make one decision today that future-you will be proud of.",
    "after": "What decision did you make today that felt right?"
  },
  {
    "theme": "Calm",
    "morning": "If things feel too much, pause and take it one bit at a time.",
    "after": "Was there a moment today when you needed to slow yourself down?"
  },
  {
    "theme": "Fun",
    "morning": "Go collect one good story to tell me later.",
    "after": "What's your best story from today?"
  },
  {
    "theme": "Boundaries",
    "morning": "You don't need everyone to like you. Stay kind and stay you.",
    "after": "Did you have a moment today when you stayed true to yourself?"
  },
  {
    "theme": "Voice",
    "morning": "You're allowed to ask questions and have opinions.",
    "after": "Was there anything you said today that you're glad you spoke up about?"
  },
  {
    "theme": "Friendship",
    "morning": "Spend time with the people who make you feel relaxed and real.",
    "after": "Who were you around when you felt most comfortable today?"
  },
  {
    "theme": "Handling hard things",
    "morning": "You can do hard things without enjoying every minute of them.",
    "after": "What was hard today, and how did you get through it?"
  },
  {
    "theme": "Perspective",
    "morning": "One tough part doesn't get to define your whole day.",
    "after": "Did one annoying thing try to take over your whole day?"
  },
  {
    "theme": "Joy",
    "morning": "Keep an eye out for one moment that makes you smile.",
    "after": "What made you smile today?"
  },
  {
    "theme": "Presence",
    "morning": "Try to really notice your day instead of rushing through it.",
    "after": "What part of today is still stuck in your head?"
  },
  {
    "theme": "Compassion",
    "morning": "Be gentle with yourself today - you're still learning.",
    "after": "Were you kind to yourself today when something didn't go perfectly?"
  },
  {
    "theme": "Social courage",
    "morning": "Say hi, join in, or start the conversation if you feel up to it.",
    "after": "Did you take any social risks today?"
  },
  {
    "theme": "Energy",
    "morning": "Save your energy for what matters today.",
    "after": "What took more energy than it should have?"
  },
  {
    "theme": "Humour",
    "morning": "I hope something today makes you properly laugh.",
    "after": "What was the funniest thing that happened today?"
  },
  {
    "theme": "Emotional honesty",
    "morning": "You don't have to pretend to be fine all the time.",
    "after": "Did you have to pretend to be okay at any point today?"
  },
  {
    "theme": "Gratitude",
    "morning": "Notice one good thing today, even if it's small.",
    "after": "What was one good thing from today?"
  },
  {
    "theme": "Focus",
    "morning": "Just do the next thing in front of you.",
    "after": "What helped you stay focused today?"
  },
  {
    "theme": "Recovery",
    "morning": "If the day gets messy, you can always reset halfway through.",
    "after": "Did you have to reset yourself at any point today?"
  },
  {
    "theme": "Taking up space",
    "morning": "You never need to shrink yourself to fit in.",
    "after": "Was there a moment today when you felt free to be fully yourself?"
  },
  {
    "theme": "Thoughtfulness",
    "morning": "Pay attention to what people say - it often tells you what they need.",
    "after": "Did anyone say something today that stayed with you?"
  },
  {
    "theme": "Pride",
    "morning": "Do one thing today that the old version of you might have avoided.",
    "after": "What did you handle better than the old version of you would have?"
  },
  {
    "theme": "Curiosity about people",
    "morning": "Be interested in people, not just in being liked by them.",
    "after": "What did you notice about people today?"
  },
  {
    "theme": "Flexibility",
    "morning": "Things don't have to go to plan for the day to still be okay.",
    "after": "Did anything not go to plan today?"
  },
  {
    "theme": "Safety",
    "morning": "Whatever happens today, you can talk to me about it later.",
    "after": "Is there anything from today you want to talk through together?"
  },
  {
    "theme": "Enjoyment",
    "morning": "Find one part of the day to genuinely enjoy.",
    "after": "What part of today did you enjoy most?"
  },
  {
    "theme": "Self-trust",
    "morning": "If something feels off, trust that feeling and respond wisely.",
    "after": "Did you have any moment today when your instincts kicked in?"
  },
  {
    "theme": "Openness",
    "morning": "Try something small today that's new or different.",
    "after": "Did you try anything new today?"
  },
  {
    "theme": "Reflection",
    "morning": "Pay attention to the kind of day you're creating.",
    "after": "If you replayed today, what would you keep and what would you change?"
  },
  {
    "theme": "Emotional awareness",
    "morning": "Notice what you're feeling, not just what you're doing.",
    "after": "What feeling showed up the most today?"
  },
  {
    "theme": "Encouragement",
    "morning": "You've got more in you than you think.",
    "after": "When today did you surprise yourself?"
  },
  {
    "theme": "Acceptance",
    "morning": "Not every day has to be amazing to still be okay.",
    "after": "Was today more great, fine, awkward, annoying, or exhausting?"
  },
  {
    "theme": "Noticing others",
    "morning": "Pay attention to who makes your day easier.",
    "after": "Who made your day easier today?"
  },
  {
    "theme": "Ownership",
    "morning": "Take responsibility for your choices, not for everyone's moods.",
    "after": "Was there a choice you made today that you feel good about?"
  },
  {
    "theme": "Meaning",
    "morning": "Look for one part of today that feels worthwhile.",
    "after": "What felt worthwhile about today?"
  },
  {
    "theme": "Support",
    "morning": "If the day feels heavy, remember you don't carry everything alone.",
    "after": "Was there anything heavy about today?"
  },
  {
    "theme": "Story of the day",
    "morning": "Go live one moment today that's worth remembering.",
    "after": "What moment from today deserves to be remembered?"
  }
];
