/** Written form cues per movement pattern (keys match the form animations). */
export interface Guide {
  steps: string[]
  tips: string[]
}

export const GUIDES: Record<string, Guide> = {
  squat: {
    steps: [
      'Set the bar on your upper back, below the bony part of your neck, and grip it just outside your shoulders.',
      'Stand with feet about shoulder-width apart, toes turned out slightly.',
      'Brace your core, then sit down and back between your heels until your hips are at or below knee height.',
      'Drive up through your whole foot, keeping your chest up and the bar over mid-foot.',
    ],
    tips: ['Knees track in line with your toes.', 'Keep heels down the whole time.', 'Take a big breath and hold it on the way down.'],
  },
  frontsquat: {
    steps: [
      'Rest the bar on the front of your shoulders with elbows pushed high and forward.',
      'Feet shoulder-width apart, toes slightly out.',
      'Sit straight down, keeping your torso as upright as you can.',
      'Stand up by driving your elbows up and pushing through mid-foot.',
    ],
    tips: ['Fingertips can stay loose under the bar; the shoulders hold it.', 'If elbows drop, the bar rolls forward.'],
  },
  goblet: {
    steps: [
      'Hold one dumbbell or kettlebell vertically against your chest.',
      'Stand slightly wider than shoulder-width.',
      'Squat down with elbows inside your knees and chest tall.',
      'Push the floor away to stand back up.',
    ],
    tips: ['Great for learning squat depth and posture.', 'Keep the weight touching your chest.'],
  },
  bwsquat: {
    steps: ['Stand with feet shoulder-width apart, arms forward for balance.', 'Sit hips back and down to a comfortable depth.', 'Stand up, squeezing your glutes at the top.'],
    tips: ['Move smoothly; no bouncing at the bottom.', 'Keep your weight over mid-foot.'],
  },
  pistol: {
    steps: ['Stand on one leg with the other leg straight in front.', 'Sit down slowly on the standing leg, arms forward.', 'Drive back up without letting the knee cave in.'],
    tips: ['Hold onto a post or use a box below you to build up.', 'Keep the heel of the working foot down.'],
  },
  lunge: {
    steps: ['Stand tall with weights at your sides.', 'Step forward and lower until both knees are about 90°.', 'Push through the front heel to return.'],
    tips: ['Back knee hovers just above the floor.', 'Keep your torso upright and your front knee over the ankle.'],
  },
  splitsquat: {
    steps: ['Rest the top of your back foot on a bench behind you.', 'Lower straight down until the front thigh is near parallel.', 'Drive up through the front foot.'],
    tips: ['Most of the weight stays on the front leg.', 'Find a foot distance where the front shin stays fairly vertical.'],
  },
  stepup: {
    steps: ['Place one whole foot on a box or bench.', 'Drive through that foot to stand on top.', 'Lower back down under control, same leg working.'],
    tips: ["Don't push off with the back leg.", 'Choose a height where your knee is at roughly hip level.'],
  },
  legpress: {
    steps: ['Sit with your back flat against the pad and feet shoulder-width on the platform.', 'Release the safeties and lower the sled until knees reach about 90°.', 'Press back up without locking your knees hard.'],
    tips: ['Keep your lower back on the pad at the bottom.', 'Higher feet work glutes more, lower feet work quads more.'],
  },
  legext: {
    steps: ['Sit with knees lined up with the machine pivot and the pad on your lower shins.', 'Straighten your legs and squeeze your quads at the top.', 'Lower slowly to the start.'],
    tips: ['Hold the handles to stay in the seat.', 'Control the way down; no swinging.'],
  },
  seatedlegcurl: {
    steps: ['Sit with knees at the machine pivot and the pad behind your ankles.', 'Curl your heels down and back as far as you can.', 'Return slowly.'],
    tips: ['Lock the thigh pad down so your hips stay put.', 'Pause briefly at full contraction.'],
  },
  legcurl: {
    steps: ['Lie face down with the pad just above your heels and knees off the bench edge.', 'Curl your heels toward your glutes.', 'Lower under control.'],
    tips: ['Keep your hips pressed into the bench.', 'Avoid jerking the weight up.'],
  },
  nordic: {
    steps: ['Kneel with your heels anchored under something solid.', 'Keep a straight line from knees to head and lean forward slowly.', 'Resist as long as you can, catch yourself with your hands, then push back up.'],
    tips: ['Use a band for help while you build strength.', 'The slower the descent, the better.'],
  },
  calf: {
    steps: ['Stand with the balls of your feet on a step or platform.', 'Lower your heels for a full stretch.', 'Rise as high as you can onto your toes and pause.'],
    tips: ['Full range beats heavy weight here.', "Don't bounce out of the bottom."],
  },
  seatedcalf: {
    steps: ['Sit with the pad on your lower thighs and balls of the feet on the platform.', 'Let your heels drop for a stretch.', 'Push up onto your toes and squeeze.'],
    tips: ['Seated calf raises target the deeper soleus muscle.', 'Pause at the top for a second.'],
  },
  deadlift: {
    steps: [
      'Stand with mid-foot under the bar, feet about hip-width.',
      'Hinge down and grip the bar just outside your legs; shins touch the bar.',
      'Flatten your back, pull your chest up and take the slack out of the bar.',
      'Push the floor away and stand up, keeping the bar close to your legs. Lower the same way.',
    ],
    tips: ['Hips and shoulders rise together.', 'Lock out by squeezing your glutes, not by leaning back.', 'Keep your lats tight: "protect your armpits".'],
  },
  rackpull: {
    steps: ['Set the bar on pins or blocks at about knee height.', 'Grip it with a flat back, like the top half of a deadlift.', 'Stand up tall, then lower back to the pins.'],
    tips: ['Allows heavier loads to train the lockout and upper back.', 'Same flat-back rules as the deadlift.'],
  },
  rdl: {
    steps: ['Stand holding the bar at your hips with a shoulder-width grip.', 'Soften your knees and push your hips back, sliding the bar down your thighs.', 'Stop when you feel a strong hamstring stretch, usually mid-shin.', 'Drive your hips forward to stand back up.'],
    tips: ['Your knees barely bend; this is a hip hinge, not a squat.', 'Keep the bar touching your legs the whole way.'],
  },
  goodmorning: {
    steps: ['Set a bar on your upper back like a squat.', 'With soft knees, push your hips back and lean forward with a flat back.', 'Go until your torso is near parallel or you feel a strong stretch, then stand up.'],
    tips: ['Start light; this loads the lower back heavily.', 'Keep your chest up and back flat.'],
  },
  kbswing: {
    steps: ['Stand with feet a little wider than shoulders, kettlebell in both hands.', 'Hike the bell back between your legs by hinging at the hips.', 'Snap your hips forward to swing the bell to chest height.', 'Let it fall back and hinge again to absorb it.'],
    tips: ['Power comes from the hips; arms just guide the bell.', 'Stand tall and squeeze glutes at the top.'],
  },
  hipthrust: {
    steps: ['Sit with your upper back against a bench and a padded bar across your hips.', 'Plant your feet so shins are vertical at the top.', 'Drive your hips up until your body is flat from shoulders to knees.', 'Lower under control.'],
    tips: ['Tuck your chin and keep your ribs down.', 'Squeeze your glutes hard for a second at the top.'],
  },
  kickback: {
    steps: ['Attach an ankle strap to a low cable and face the machine.', 'Hinge forward slightly and hold the frame.', 'Kick the working leg back and up, squeezing the glute.', 'Return slowly.'],
    tips: ["Don't arch your lower back to get the leg higher.", 'Keep the movement smooth and controlled.'],
  },
  hyper: {
    steps: ['Set the hip pad just below your hip bones and hook your heels.', 'Lower your upper body toward the floor with a straight back.', 'Raise up until your body forms a straight line.'],
    tips: ["Don't hyperextend at the top.", 'Hold a plate across your chest to add weight.'],
  },
  bench: {
    steps: [
      'Lie with your eyes under the bar, feet flat on the floor.',
      'Grip slightly wider than shoulder-width, pull your shoulder blades back and down.',
      'Lower the bar to your mid-chest with elbows about 45° from your body.',
      'Press the bar back up over your shoulders.',
    ],
    tips: ['Keep your glutes on the bench and feet planted.', 'Touch the chest lightly; no bouncing.', 'Use a spotter or safety pins for heavy sets.'],
  },
  incline: {
    steps: ['Set the bench to about 30–45°.', 'Lower the weight to your upper chest.', 'Press up and slightly back over your shoulders.'],
    tips: ['A lower incline keeps more focus on the chest.', 'Keep shoulder blades pinned back.'],
  },
  dbfly: {
    steps: ['Lie on a bench holding dumbbells above your chest, palms facing.', 'With a slight bend in the elbows, open your arms in a wide arc.', 'Stop at a comfortable chest stretch and bring the weights back together.'],
    tips: ['Keep the elbow bend fixed throughout.', 'Use lighter weights than for pressing.'],
  },
  skullcrusher: {
    steps: ['Lie on a bench holding the bar above your chest with a narrow grip.', 'Bend only at the elbows to lower the bar toward your forehead.', 'Extend your arms back to the start.'],
    tips: ['Keep upper arms still and slightly angled back.', 'Lower slowly, especially with heavier loads.'],
  },
  pullover: {
    steps: ['Lie on a bench holding one dumbbell above your chest with both hands.', 'With slightly bent arms, lower it back behind your head.', 'Pull it back over your chest.'],
    tips: ['Move from the shoulders, not the elbows.', 'Keep your hips low and core braced.'],
  },
  ohp: {
    steps: ['Hold the bar on the front of your shoulders, grip just outside shoulder-width.', 'Squeeze glutes and brace your core.', 'Press the bar straight up, moving your head back slightly to clear it.', 'Finish with the bar over your mid-foot and head through.'],
    tips: ["Don't lean back to press.", 'Keep elbows slightly in front of the bar at the start.'],
  },
  dbpress: {
    steps: ['Hold dumbbells at shoulder height, palms forward or facing in.', 'Press them overhead until arms are straight.', 'Lower back to your shoulders under control.'],
    tips: ['Keep your ribs down; avoid arching.', 'Seated with back support is easier to keep strict.'],
  },
  machinepress: {
    steps: ['Adjust the seat so the handles line up with your mid-chest.', 'Press the handles forward until arms are almost straight.', 'Return slowly until you feel a stretch.'],
    tips: ['Keep your back on the pad.', "Don't let the stack slam between reps."],
  },
  pushup: {
    steps: ['Start in a plank with hands just wider than your shoulders.', 'Lower your chest toward the floor with elbows about 45°.', 'Push back up to straight arms.'],
    tips: ['Keep a straight line from head to heels.', 'Elevate your hands to make it easier.'],
  },
  dip: {
    steps: ['Support yourself on the bars with straight arms.', 'Lean slightly forward and lower until your upper arms are about parallel to the floor.', 'Press back up to lockout.'],
    tips: ['More forward lean works chest; upright works triceps.', "Don't drop too deep if your shoulders complain."],
  },
  benchdip: {
    steps: ['Place your hands on a bench behind you, legs out in front.', 'Bend your elbows to lower your hips.', 'Press back up.'],
    tips: ['Keep your back close to the bench.', 'Bend your knees to make it easier.'],
  },
  pullup: {
    steps: ['Hang from the bar with hands about shoulder-width apart.', 'Pull your shoulder blades down, then pull your chest toward the bar.', 'Get your chin over the bar, then lower all the way down.'],
    tips: ['No kipping or swinging for strength work.', 'Use a band or assisted machine to build up reps.'],
  },
  invertedrow: {
    steps: ['Hang under a bar set at waist height, heels on the floor, body straight.', 'Pull your chest to the bar.', 'Lower back to straight arms.'],
    tips: ['Keep hips up in line with your body.', 'Bend your knees to make it easier.'],
  },
  row: {
    steps: ['Hinge forward to about 45°, back flat, holding the weight with straight arms.', 'Pull the weight toward your lower ribs, leading with the elbows.', 'Lower it under control.'],
    tips: ['Keep your torso still; no heaving.', 'Squeeze your shoulder blades together at the top.'],
  },
  pulldown: {
    steps: ['Sit with thighs under the pads and grip the bar wider than shoulders.', 'Pull the bar down to your upper chest, leaning back only slightly.', 'Let it rise slowly until arms are straight.'],
    tips: ['Think "elbows down to your back pockets".', "Don't pull behind the neck."],
  },
  cablerow: {
    steps: ['Sit tall with feet on the platform and knees slightly bent.', 'Pull the handle to your stomach, squeezing your shoulder blades.', 'Reach forward slowly, letting your shoulders stretch.'],
    tips: ['Keep your back straight; minimal rocking.', 'Elbows travel close to your sides.'],
  },
  straightarm: {
    steps: ['Face a high cable, arms straight holding a bar or rope.', 'Hinge slightly forward and pull the handle down to your thighs in an arc.', 'Return slowly with arms straight.'],
    tips: ['Keep a tiny bend in the elbows and do not let it change.', 'Feel it in the lats, not the triceps.'],
  },
  facepull: {
    steps: ['Set a rope at upper-chest to face height.', 'Pull the rope toward your face, splitting the ends apart.', 'Finish with hands beside your ears, then return.'],
    tips: ['Lead with the elbows, high and wide.', 'Light weight, smooth reps.'],
  },
  shrug: {
    steps: ['Stand holding weights at your sides.', 'Lift your shoulders straight up toward your ears.', 'Pause, then lower slowly.'],
    tips: ["Don't roll your shoulders.", 'Keep arms straight; the traps do the work.'],
  },
  uprightrow: {
    steps: ['Hold the bar with a shoulder-width grip at your thighs.', 'Pull it up along your body until elbows reach shoulder height.', 'Lower slowly.'],
    tips: ['A wider grip is easier on the shoulders.', 'Stop at shoulder height.'],
  },
  hangraise: {
    steps: ['Hang from a bar with straight arms.', 'Raise your straight legs until they are level with your hips or higher.', 'Lower under control without swinging.'],
    tips: ['Tilt your pelvis up at the top to really work the abs.', 'Bend the knees if straight legs are too hard.'],
  },
  kneeraise: {
    steps: ['Hang from a bar with straight arms.', 'Bring your knees up toward your chest.', 'Lower slowly.'],
    tips: ['Avoid swinging; pause at the bottom if needed.', 'Curl your hips up at the top.'],
  },
  curl: {
    steps: ['Stand holding the weights with arms straight, palms forward.', 'Curl the weights up by bending only at the elbows.', 'Squeeze at the top, then lower slowly.'],
    tips: ['Keep elbows pinned at your sides.', 'No swinging from the hips.'],
  },
  bbcurl: {
    steps: ['Hold the bar with a shoulder-width underhand grip.', 'Curl it up, keeping your elbows by your sides.', 'Lower all the way down under control.'],
    tips: ['Stand tall; avoid leaning back.', 'Full range from straight arms to full squeeze.'],
  },
  pushdown: {
    steps: ['Stand facing a high cable, gripping the bar or rope with elbows at your sides.', 'Push down until your arms are straight.', 'Let the handle rise until forearms are about parallel to the floor.'],
    tips: ['Only your forearms move.', 'Split the rope apart at the bottom for an extra squeeze.'],
  },
  ohtext: {
    steps: ['Hold the weight overhead with arms straight.', 'Bend your elbows to lower it behind your head.', 'Extend your arms back up.'],
    tips: ['Keep elbows pointing forward and close together.', 'Brace your core so your back does not arch.'],
  },
  raise: {
    steps: ['Stand holding dumbbells at your sides.', 'Raise your arms out to the sides with a slight elbow bend.', 'Stop at shoulder height, then lower slowly.'],
    tips: ['Lead with your elbows, not your hands.', 'Use light weights and no momentum.'],
  },
  frontraise: {
    steps: ['Hold dumbbells in front of your thighs.', 'Raise them in front of you to shoulder height.', 'Lower slowly.'],
    tips: ["Don't swing the body.", 'Alternate arms if keeping strict is hard.'],
  },
  reversefly: {
    steps: ['Bend forward at the hips with a flat back, weights hanging under your chest.', 'Raise your arms out to the sides, squeezing your shoulder blades.', 'Lower slowly.'],
    tips: ['Keep a slight bend in the elbows.', 'Think of pushing the weights out, not up.'],
  },
  fly: {
    steps: ['Stand between two high cables (or sit in the pec deck) with arms open.', 'Bring your hands together in front of your chest in a hugging arc.', 'Return slowly until you feel a chest stretch.'],
    tips: ['Keep a soft, fixed bend in the elbows.', 'Squeeze the chest when the hands meet.'],
  },
  crunch: {
    steps: ['Lie on your back with knees bent and feet flat.', 'Curl your shoulders off the floor by contracting your abs.', 'Lower back down slowly.'],
    tips: ["Don't pull on your neck.", 'Small, controlled range is enough.'],
  },
  situp: {
    steps: ['Lie on your back with knees bent and feet anchored or flat.', 'Curl all the way up until your chest is near your thighs.', 'Lower slowly back down.'],
    tips: ['Exhale on the way up.', 'Avoid yanking with your arms.'],
  },
  cablecrunch: {
    steps: ['Kneel facing a high cable, holding the rope beside your head.', 'Crunch down by curling your ribs toward your hips.', 'Return slowly to the stretched position.'],
    tips: ['Hips stay still; the spine curls.', 'Keep the rope fixed next to your head.'],
  },
  plank: {
    steps: ['Rest on your forearms and toes, elbows under shoulders.', 'Make a straight line from head to heels.', 'Hold, breathing steadily.'],
    tips: ['Squeeze glutes and brace like you are about to be poked in the stomach.', "Don't let the hips sag or pike up."],
  },
  mountainclimber: {
    steps: ['Start in a high plank.', 'Drive one knee toward your chest, then switch legs quickly.', 'Keep alternating at a steady rhythm.'],
    tips: ['Keep hips level with your shoulders.', 'Hands stay planted under your shoulders.'],
  },
  abwheel: {
    steps: ['Kneel holding the wheel under your shoulders.', 'Roll forward slowly, keeping your back from sagging.', 'Pull back to the start using your abs.'],
    tips: ['Only go as far as you can keep a flat back.', 'Tuck your pelvis slightly.'],
  },
  twist: {
    steps: ['Stand side-on to the cable (or sit for Russian twists) holding the handle with both hands.', 'Rotate your torso to pull across your body.', 'Return slowly with control.'],
    tips: ['Rotate from the trunk, arms mostly straight.', 'Keep your hips facing forward.'],
  },
  clean: {
    steps: ['Start like a deadlift with a slightly wider grip.', 'Lift the bar past your knees, then explode with hips and legs.', 'Pull yourself under and catch the bar on your shoulders in a front squat.', 'Stand up to finish.'],
    tips: ['The bar stays close to the body.', 'Learn it with a coach or an empty bar first.'],
  },
  snatch: {
    steps: ['Take a wide grip and set up like a deadlift.', 'Lift to above the knees, then extend explosively.', 'Pull under and catch the bar overhead in a squat.', 'Stand up with the bar locked out.'],
    tips: ['Very technical; practice with a PVC pipe or empty bar.', 'Lock your elbows firmly in the catch.'],
  },
  thruster: {
    steps: ['Hold the bar in the front rack.', 'Front squat down.', 'Drive up and use that momentum to press the bar overhead.'],
    tips: ['One fluid motion from squat to press.', 'Keep elbows high in the squat.'],
  },
  boxjump: {
    steps: ['Stand facing the box, feet hip-width.', 'Swing your arms back and dip into a quarter squat.', 'Jump and land softly on the box with both feet.', 'Stand tall, then step down.'],
    tips: ['Land in a quiet half squat.', 'Step down rather than jumping down to save your joints.'],
  },
  run: {
    steps: ['Stay tall with a slight forward lean.', 'Land with your foot under your hips.', 'Swing your arms forward and back, not across.'],
    tips: ['Short, quick steps are easier on the joints.', 'Build distance gradually.'],
  },
  carry: {
    steps: ['Pick up heavy weights at your sides.', 'Stand tall, shoulders back.', 'Walk with short, controlled steps.'],
    tips: ['Grip hard and keep your core braced.', "Don't let the weights swing."],
  },
  stairs: {
    steps: ['Stand tall and hold the rails lightly.', 'Step with your whole foot.', 'Keep a steady rhythm.'],
    tips: ["Don't lean heavily on the handrails.", 'Push through the heel.'],
  },
  bike: {
    steps: ['Set the seat so your knee is slightly bent at the bottom of the pedal stroke.', 'Pedal smoothly in circles.', 'Keep your upper body relaxed.'],
    tips: ['Adjust resistance instead of bouncing.', 'Keep knees tracking straight.'],
  },
  rower: {
    steps: ['Start at the catch: shins vertical, arms straight, leaning slightly forward.', 'Push with your legs, then swing back, then pull the handle to your ribs.', 'Return arms, body, then legs.'],
    tips: ['Order: legs, body, arms. Then reverse it.', 'Most of the power comes from the legs.'],
  },
  rope: {
    steps: ['Hold the handles at hip height, elbows close.', 'Turn the rope with your wrists.', 'Make small hops just high enough for the rope to pass.'],
    tips: ['Stay on the balls of your feet.', 'Keep jumps low and relaxed.'],
  },
  abduction: {
    steps: ['Sit in the machine with pads on the outside (abduction) or inside (adduction) of your knees.', 'Push your legs apart (or squeeze them together).', 'Return slowly.'],
    tips: ['Sit tall and hold the handles.', 'Pause at the end of each rep.'],
  },
}

export const FALLBACK_GUIDE: Guide = {
  steps: ['Set up in a stable position.', 'Move through the full range under control.', 'Return slowly to the start.'],
  tips: ['Use a weight you can control for every rep.'],
}
