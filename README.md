# NATRIUM ACADEMY

## Latest classroom updates - 3 December 2026

### Consistent science lab layouts

Standalone science labs and science activities embedded in the Grade 7–9 dashboards share the atom lab's navy panels, teal information, lime primary actions, form controls and apparatus cards. Desktop layouts use three regions: procedure, workbench/notebook and apparatus shelf. Narrow screens stack these regions. Diagram colours retain their scientific meaning.

The cell builders, cell microscope and solid-pressure lab also provide PDF notebook downloads.

### Grade 8: Pressure in liquids

Open **Grade 8 → Integrated Science → Force and Energy → Pressure in liquids**, or visit `/educations/grade-8/integrated-science/force-and-energy/pressure-in-liquids/` on your running site.

1. Place the collecting tray, open vessel, water jug and ruler on the bench. Drag apparatus or select it and use **Place selected apparatus**.
2. Write a prediction, choose a water-level mark and select **Fill to mark**.
3. Select **Remove tape**. Water visibly drains, the level drops and the sideways jet weakens. Playback runs at **30× model time**; the starting-level marker and drop readout show the change. Water below the outlet remains in the vessel.
4. Select **Pause and read**, enter the depth above the outlet and write an observation. **Step 10 s** advances ten seconds of model time for learner-paced observation.
5. Select **Record this run**. Nearby guidance explains missing steps or incorrect readings without losing the observation.
6. Replace the tape, refill and record a second run with the same hole at a depth at least **5 cm different**. Then record a run with **Both sides** selected.
7. Answer all **five multiple-choice questions**, including a pressure calculation, and select **Record & check answers**. Results and missing requirements appear beside the button. Changed answers can be checked again; repeat clicks do not create duplicate saved checks.
8. Download the PDF notebook or review saved evidence in **My lab notebooks**. Resetting apparatus retains trials and answers. Restored drafts start paused with the holes taped.

The pressure table shows the working for **p = hρg**:

- **p**: water-column pressure in pascals (Pa).
- **h**: depth below the water surface, converted from centimetres to metres by dividing by 100. The outlet is 10 cm above the base, so subtract 10 cm from the water-level reading first.
- **ρ** (rho): water density, **1000 kg/m³**.
- **g**: gravitational field strength, **9.8 N/kg**.

For example, a water level of 25 cm gives a depth of 15 cm = 0.15 m, so **p = 0.15 × 1000 × 9.8 = 1470 Pa**. Table calculations use the learner's recorded depth and round pressure to the nearest pascal. Atmospheric pressure is excluded. Jet paths are idealised teaching illustrations, not calibrated experimental measurements.

Drafts, observations and checked answers use the existing storage adapter under `grade8-liquid-pressure-v1-draft`. Earlier saved checks remain readable when the fifth question is added.

### Verification

Run the liquid-pressure model and UI regression tests from the repository root:

```powershell
node --test educations/js_tests/liquid_pressure.test.cjs educations/js_tests/liquid_pressure_ui.test.cjs educations/js_tests/liquid_pressure_hub.test.cjs
```

All **22 liquid-pressure tests** passed, covering drainage, pause/resume, depth calculations, recording, quiz feedback, corrected answers, duplicate prevention, draft recovery and PDF export data. The project audit also passed the complete **405-test JavaScript suite** and **148-test Django suite**, production static collection, dependency consistency and database migration checks. Python, JavaScript, CSS, JSON, YAML, template dependencies and local documentation links were checked. These automated checks do not replace classroom content review or visual browser verification.

The audit corrected reduced-motion playback controls, invalid depth readings and draft recovery, comparisons based on the recorded readings, fullscreen scrolling, apparatus-shelf selectors and nested separation layouts. Rebuild the generated static manifest with `python manage.py collectstatic --noinput` after updating production assets.

The Django route/template checks can be run with the project's Python environment:

```powershell
python manage.py test educations.test_liquid_pressure
```

## Previous classroom updates - 30 November 2026

- **Grade 8 > Living Things and Its Environment > Plant and animal cells:** drag the microscope and prepared slides to the bench, load one slide at a time, switch on the light and focus at 40x to 400x. Explore the naturalistic cell structures, save observations and complete five multiple-choice comparison questions. These are enhanced teaching illustrations. Focused images have no residual blur; highlights identify parts without replacing specimen colours.
- **Grade 7 > Scientific Investigation > Microscope Assembly Guide:** a three-minute animation includes narration, English captions, a transcript and a link to the 12-part microscope builder. Its public media assets are included in portable Docker deployment.
- Cell notebook drafts, captured views and comparison history use independent account-scoped storage keys, appear in the Grade 8 notebook hub and export as a JSON backup. Existing osmosis, diffusion and other practicals remain available. Both microscope activities support learner-paced work; the cell lab includes touch and keyboard alternatives.

- **Grade 8 cell model builders:** separate plant and animal experiments use the skin lab's plan, assemble, check and revise pattern. Learners drag individually illustrated parts onto numbered attachment points, undo placements and return parts to the shelf. Dragging near the screen edges scrolls the page to reach off-screen targets. The plant model contains wall, membrane, cytoplasm, chloroplasts, nucleus, mitochondria and a large central vacuole; the animal model contains membrane, cytoplasm, nucleus and mitochondria. Each correctly checked model unlocks recording of four-choice labelling questions (seven plant labels and four animal labels). Written plans, observations, incorrect and corrected attempts, account-scoped drafts, JSON backups and Grade 8 notebook entries are preserved independently under `grade8-plant-cell-builder-v1[-draft]` and `grade8-animal-cell-builder-v1[-draft]`. These are simplified, enlarged teaching models with illustrative colours, not microscope photographs.

- **Grade 8 > Force and Energy > Pressure in solids:** a direct card opens a learner-led block-and-sand investigation. Drag the tray, 10 N block, ruler, levelling tool and two removable 10 N loads; select a contact face and open its top-view measuring station; drag the graduated ruler to align zero, record the length, rotate 90 degrees to measure the width, and enter length multiplied by width before testing; gently lower and release, lift, observe, record and level before repeating. The notebook checks that one area comparison uses equal force and one force comparison uses equal area before recording five multiple-choice answers. Impressions and the side view are qualitative, with optional average-pressure calculations in Pa. Independent `grade8-solid-pressure-v1[-draft]` data preserves trial readings, learner notes and practice history, with JSON backup, phone/keyboard alternatives and Grade 8 notebook integration.

The pressure ruler supports mouse, pen and touch dragging, gentle zero alignment, arrow-key movement, fine/coarse keyboard steps, zoom and blank-space panning. Incorrect readings and area calculations can be revised. Ruler position, pending entries and verified dimensions survive draft recovery; legacy verified areas and recorded pressure trials remain compatible.

Validation: **380 JavaScript tests** and the complete **144-test Django regression suite** passed. Desktop and phone checks passed dragging, slide loading, focus, comparisons, saving, recovery and export. Production static asset collection passed. Teacher content approval remains part of launch preparation.



## Deployment preparation

The portable Docker deployment is documented in [DEPLOYMENT.md](DEPLOYMENT.md). It provides HTTPS through Caddy, non-root Gunicorn, persistent PostgreSQL and uploads, shared Redis caches/request limits, readiness checks, and a private content-transfer command. The image includes the five curated Grade 7 lessons, private-work storage, consent-aware accounts, class submissions and the CPU handwriting recognizer. Ask AI has been removed. Secrets, local databases, uploads and authoring workspaces are excluded from the build. Copy `.env.production.example` to a private `.env.production` and supply the server domain and fresh secrets before launching.

`python manage.py export_deployment deployment-backups/classroom-transfer.zip` exports accounts, classes, resources and uploaded files for a fresh deployment. Keep this archive private; it contains account password hashes. Browser-only whiteboards and lab notebooks need separate learner exports. GitHub Actions checks application behavior and the Linux deployment stack; the website has not yet been published.



## Accounts, private work and teacher review

- Public signup starts with an age band and recovery email. Under-18 requests require an explicit guardian acknowledgement before collecting a new learner username or password. Email possession alone does not establish legal guardianship; disputes require staff review. Links expire after 24 hours. Existing accounts and hashes are preserved and complete verification before new online saving.
- Forgotten-password pages use username plus verified recovery email, one-hour one-use reset links, CSRF protection and request limits. Staff recovery records the identity-check method and requires the learner to change the temporary password.
- **My Learning** includes grade, recent lessons, explicit self-reported completion, classes, drafts, submissions and feedback. Practice marks are distinct from teacher assessments.
- Whiteboards, document attachments and Grade 7–9 notebook/reflection/drawing keys use an explicit account-scoped storage adapter. Verified accounts autosave online; offline edits stay queued locally. Concurrent revisions retain both copies until the learner chooses. Old unowned work is never assigned automatically: My Learning offers previewed opt-in import, including legacy whiteboard documents where present.
- Private files are outside public media. Each learner has a 50 MB allowance and a 10 MB document limit. Export online work, delete drafts and remove unused documents from My Learning. Submitted copies retain their attachments. The current item limits are 400 saved-work keys and 200 private documents per account.
- Administrators approve users as teachers through the user-list action, then assign them to grade-based class groups. Teachers have no administrator access by default. Learners request membership using class codes; assigned teachers approve it and review only submitted copies. Resubmissions and assessment history are retained.
- Help, Support, Privacy, Terms, Guardian Information and Account Deletion pages are available. Owner email, real SMTP delivery and Kenyan privacy/content approval are still launch inputs; no compliance certification or classroom trial is claimed.

Use the private operations and rollout instructions in [LAUNCH_READINESS.md](LAUNCH_READINESS.md). The generated [content inventory](CONTENT_REVIEW.md) checks runtime assets and records the published review scope. Named-teacher scientific approval remains required.

Validation on 3 November 2026: 132 Python tests and 180 JavaScript tests passed. The [Linux deployment checks](https://github.com/Natiri-Spencer/Education-website/actions/runs/41696301368) passed PostgreSQL permissions, HTTPS/video seeking, 20 synthetic learner sessions with zero errors, encrypted backup failure cleanup and an isolated restoration with matching records/file hashes. Real provider email/storage, target-server capacity and the supervised classroom trial remain launch checks.

## Current learning features

- NATRIUM ACADEMY branding and an About Us page with the academy mission and vision.
- Classes with lesson modules, diagrams, activities, assessment questions and teacher notes.
- A whiteboard graph plotter for linear, quadratic and cubic functions, including implicit multiplication such as `y = 2x + 5`. Students can enter a function to fill an x–y table or plot from entered table values.
- Image and document uploads, editable graphs, handwriting recognition and account-based private saving.
- Grade 7–9 science investigations and narrated lesson videos.

## Lesson videos and Canva assets

All five reproductive-health lessons appear under **Grade 7 → Integrated Science → Living Things and Environment** in both the dashboard and subject resources. Female and male reproductive-system videos open dedicated pages with video, audio, captions, downloads and transcripts. Their original upload records and files are retained, while duplicate entries are hidden from the subject's general Videos list. The versioned exports make these pages available after cloning without database lesson records. Their routes end in `/female-reproductive-system/` and `/male-reproductive-system/` under `/educations/grade-7/integrated-science/living-things-and-environment/`.

The [Female Reproductive System lesson](exports/female-reproductive-system/README.md) is a five-minute Grade 7 Integrated Science animation with labelled anatomy, ovulation and egg transport, narration, visible captions and review questions. The exported video is 1920 × 1080 at 24 fps.

- [Play or download the complete video](exports/female-reproductive-system/female-reproductive-system-grade7-5min.mp4).
- [Canva asset pack](exports/female-reproductive-system/female-reproductive-system-canva-assets.zip): complete video, 13 individual scene clips, narration, artwork, captions, transcript and timing notes.
- [Transcript](exports/female-reproductive-system/transcript.txt) and [scientific references](exports/female-reproductive-system/sources.md).

These files were produced locally and can be imported into Canva. They are not a hosted Canva design. Narration uses the installed Windows voice; the illustration was generated with the built-in ImageGen tool, with the prompt preserved in the asset folder.

The [Male Reproductive System lesson](exports/male-reproductive-system/README.md) is a five-minute Grade 7 animation with simple narration, a realistic labelled human pelvic cutaway, sperm transport, captions and review questions. Its Canva handoff includes 12 scene clips and separate audio and subtitle files.

- [Play or download the revised human-anatomy video](exports/male-reproductive-system/male-reproductive-system-grade7-human-anatomy-5min.mp4).
- [Download narration audio](exports/male-reproductive-system/narration.mp3).
- [Download the male-system Canva asset pack](exports/male-reproductive-system/male-reproductive-system-canva-assets.zip).
- [Read the transcript](exports/male-reproductive-system/transcript.txt), [scientific references](exports/male-reproductive-system/sources.md), and [artwork attribution](exports/male-reproductive-system/assets/ATTRIBUTION.md).

The male-system video uses the normal-anatomy panel of a BruceBlaus / Blausen Medical illustration, with labels and animated transport mapped to the depicted organs. The adapted video and scene clips are distributed under CC BY-SA 4.0; retain the included attribution when reusing them. Both reproductive-system lessons are five minutes long, with 1080p video and visible captions.

The [Fertilisation: The Sperm’s Journey lesson](exports/fertilization/README.md) follows the vagina → cervix → uterus → fallopian tube, then zooms in on one sperm entering the egg. It explains protective changes, why extra sperm remain outside, how unused sperm are eventually cleared, and the formation of a zygote. The five-minute Grade 7 lesson includes simple narration, anatomical and microscopic teaching visuals, captions, review questions, and 12 Canva scene clips.

- [Complete fertilisation video](exports/fertilization/fertilization-grade7-5min.mp4), [audio](exports/fertilization/narration.mp3), and [Canva asset pack](exports/fertilization/fertilization-canva-assets.zip).
- [Scientific sources and model limits](exports/fertilization/sources.md) and [artwork prompts](exports/fertilization/assets/visual-prompt.txt).

Additional exports are in `exports/digestion/`, `exports/photosynthesis/` and `exports/branding/`. Editable storyboards and rendering scripts are in `tools/`. Rendering requires Node.js with `sharp` (and `@napi-rs/canvas` for the pregnancy lesson), FFmpeg at the path configured in each script, and Windows SAPI for the narration scripts. These authoring dependencies are separate from the Django website requirements.

The fertilisation lesson is available in **Grade 7 → Integrated Science → Living Things and Environment** at `/educations/grade-7/integrated-science/living-things-and-environment/fertilisation/`. Its page includes video, audio, English captions, downloads, and a transcript. It serves the versioned files in `exports/fertilization/` with byte-range support for seeking; no database lesson record is required after cloning.

Other uploaded lesson records and media in the local database are not installed by cloning the repository. Apply migrations and add those exported MP4s to the intended grade/subject through the admin resources interface. The female-system, male-system and fertilisation lessons have also been added to Grade 7 Integrated Science in the development database. Use persistent media storage for uploads on a deployed website.

The [Implantation and Pregnancy lesson](exports/pregnancy/README.md) continues this sequence under **Grade 7 → Integrated Science → Living Things and Environment**. The five-minute video explains blastocyst implantation, embryo and fetal development, the placenta and umbilical cord, amniotic fluid, the three trimesters, and gestation counting in simple English. It includes original anatomy artwork, narration, visible captions, separate audio, a transcript, and 12 Canva-ready scene clips. The website page is at `/educations/grade-7/integrated-science/living-things-and-environment/implantation-and-pregnancy/` and serves versioned assets without a database lesson record. Scientific references and artwork prompts accompany the export.

- [Watch or download the pregnancy video](exports/pregnancy/pregnancy-grade7-5min.mp4), [listen to the audio](exports/pregnancy/narration.mp3), or [download the Canva pack](exports/pregnancy/pregnancy-canva-assets.zip).
- [Transcript](exports/pregnancy/transcript.txt), [scientific sources](exports/pregnancy/sources.md), [original artwork prompts](exports/pregnancy/assets/visual-prompts.md), and [verification results](exports/pregnancy/verification.md).
- Verified: exactly 300 seconds, 1080p at 24 fps, complete video/audio decoding, all 12 narrated clips, caption loading, video seeking, audio playback, and mobile layout. Run `python manage.py test educations.test_curriculum_lessons` for the website lesson checks.

Temporary narration fragments, render previews and QA screenshots under `tmp/` are excluded from Git. Final shareable exports remain versioned.

**Video 5 — [Physical Changes During Adolescence](exports/adolescence/README.md)** is a five-minute Grade 7 Integrated Science lesson under **Living Things and Environment**. It explains shared changes, typical changes in girls and boys, menstrual periods, voice changes, different puberty timing, and personal care using simple narration and respectful, fully clothed diagrams.

- [Complete video](exports/adolescence/adolescence-grade7-5min.mp4), [audio](exports/adolescence/narration.mp3), and [Canva handoff pack](exports/adolescence/adolescence-canva-assets.zip) with 12 narrated scenes, captions, transcript and artwork notes.
- [Scientific references and teaching limits](exports/adolescence/sources.md). The local lesson page is `/educations/grade-7/integrated-science/living-things-and-environment/physical-changes-during-adolescence/` and serves the versioned files without a database lesson record.
- Editable diagrams are in `tools/adolescence_visuals.cjs`; narration and rendering scripts use the `adolescence` prefix. Authoring requires `@napi-rs/canvas`, `sharp`, Windows SAPI and FFmpeg.

## Whiteboard handwriting autocorrection

The whiteboard keeps every original pen stroke and proposes editable corrections after a short pause. Ordinary, fully covered equations use a fast geometry and Windows Ink path. Fractions, powers, roots, and calculus notation can use the local PP-FormulaNet_plus-M model; prose uses Windows Ink with the bundled PyTorch recognizer as a fallback. Recognition transcribes the writing without solving or repairing the author's mathematics.

Every suggestion requires review before it replaces ink. The review dialog shows the source handwriting, alternatives, recognition details, and a checkbox for each line. Unselected or unread regions remain as ink. **Undo** and **Restore original handwriting** recover the source strokes, and manual edits are protected from later recognition passes. Boards, source ink, recognition profile, and view positions remain saved in the browser.

The whiteboard also accepts voice equations and interactive function graphs. **Voice equation** starts browser speech recognition directly from the microphone click, keeps listening across short pauses, and preserves the transcript if the browser restarts its speech session. Its live status reports permission, microphone, and speech-service failures instead of leaving an unexplained blank transcript. It converts general linear, quadratic, and cubic equations with a deterministic parser and supports arbitrary coefficients, variables, powers, roots, fractions, decimals, inequalities, and common functions. It shows an editable rendered preview before insertion; unsupported browsers retain the typed-transcript fallback. **Graph** safely parses explicit functions such as `y = x^2` without JavaScript evaluation, plots whitelisted arithmetic and common functions as native SVG, and keeps the graph editable, movable, resizable, undoable, saved, and exportable with the board.

The eraser removes both handwriting and equation elements, including equations created by voice input. Touching the canvas with four or more fingers clears every board element in one undoable action; **Undo** restores the complete board.

### Whiteboard uploads

Uploads accepts multiple PNG/JPEG/WebP images and PDF, Word, Excel, PowerPoint, TXT and CSV documents, up to 10 MB each. Images appear on the canvas. Documents appear as movable file cards; double-click a card or use its download button in Uploads to retrieve the original file. Documents are stored in IndexedDB on the device, keeping large file contents out of the board's localStorage history. Editable board downloads embed attachments for transfer to another browser; importing restores the original bytes under new local attachment IDs. Portable backups support up to 40 MB of document attachments, with a 64 MB board import limit. Download a board backup before clearing browser storage. Documents are attachments, not rendered Office/PDF previews.

The endpoint is CSRF-protected, size-limited, and caches results by exact strokes and model revision. Recognition timeouts and worker failures retain the original ink. On Windows, the native bridge compiles `educations/HandwritingRecognizer.cs` into the ignored `tmp/whiteboard_ink/` directory. The optional formula model runs locally in the ignored `tmp/formula_runtime/` directory, with weights stored under ignored `models/formula/`. A readiness request prewarms the persistent formula worker in the background.

See [WHITEBOARD_PIPELINE.md](WHITEBOARD_PIPELINE.md) and [HANDWRITING_IMPLEMENTATION_STATUS.md](HANDWRITING_IMPLEMENTATION_STATUS.md) for setup, measured limits, evaluation, and retraining instructions.

Run the whiteboard checks with:

```powershell
node --test educations/js_tests/whiteboard.test.cjs educations/js_tests/whiteboard_rendering.test.cjs educations/js_tests/whiteboard_voice_math.test.cjs educations/js_tests/whiteboard_graph.test.cjs
.\Scripts\python.exe manage.py test educations.test_handwriting educations.test_ink_accuracy educations.test_whiteboard educations.test_calculus_ink educations.test_math_validation educations.test_neural_ink
.\Scripts\python.exe tools/check_ink_endpoint.py
```

An online learning website for CBC learners. Students can find learning materials and explore virtual science labs. Python classes are coming soon.

## 🚀 Features

- Browse learning materials by grade and subject.
- View PDF, video, and image resources.
- See the upcoming Python classes announcement on the Classes page.
- Let staff manage courses and learning materials through the admin site.
- Explore virtual labs for Grades 7–9.
- Use the Grade 9 Mathematics scale-drawing lab to plot learner-chosen locations and measure true and compass bearings with a movable protractor.
- Use the Grade 9 Mathematics coordinates-and-graphs lab to generate value tables, compare straight-line gradients, and save a downloadable investigation notebook.

Virtual-lab and resource-library video download links require a signed-in, active staff/admin account. Learners, parents and guests can still play and seek videos. Download requests are checked on the server, including range and HEAD requests, and non-admin players hide the native download control in supporting browsers. Playback streams remain copyable through browser capture or screen recording.

## 🧪 Virtual Labs

- Choose Grade 7, 8, or 9 to open its lab dashboard.
- Browse labs grouped by subject and strand.
- Grade 9 **Force and Energy → Curved mirrors** includes the distant-object method for estimating a concave mirror’s focal length. Learners collect the four apparatus, position and focus the screen, align the metre rule, read magnified scales and record three trials. The image responds to focus, height and mirror aim; no focal reading is supplied automatically. The notebook validates readings and subtraction, calculates a three-trial mean and downloads PDF notebooks. Work uses the account-scoped storage adapter and is visible in Grade 9 My lab notebooks. Use a tree/building, never the Sun.
- A second **Curved mirrors → Locate images in a concave mirror** investigation supplies a draggable concave mirror, white screen, arrow object slit and candle. Learners light the source, position the object themselves and search for focus at all six cases: infinity (explicit ideal parallel-ray limit), beyond C, at C, between C and F, at F, and between F and P. Real images respond to screen focus; virtual images appear only in a separate mirror-eye view, never on the screen. At F, no finite screen image forms. Optional ray paths distinguish real light from dashed backward extensions. Keyboard and touch controls complement dragging. Per-case observations and image classifications receive practice feedback, retain earlier entries, download as PDF, and appear in Grade 9 My lab notebooks. Drafts and records use distinct account-scoped `grade9-science-concave-images-v1[-draft]` keys without changing the first experiment’s notebook. The small-angle model uses f = 20 cm; the bench has a finite travel range.
- **Experiment 3: Locate images in a convex mirror** reuses Experiment 2’s apparatus, dragging, keyboard/touch controls, observations and classifications. Its reflecting surface and ray geometry are convex, with f = −20 cm. F and C are behind the mirror; the six trials use infinity and the same finite object distances as Experiment 2 (front guides at 20 and 40 cm). All finite images are virtual, upright and diminished between P and F; the infinity limit is point-like at F. The white screen never displays a virtual image. Learners search the screen and use the separate mirror-eye view before recording. Records and drafts use independent `grade9-science-convex-images-v1[-draft]` keys, have PDF export and their own Grade 9 notebook table. Experiments 1 and 2 retain their original records and links.
- Grade 9 **Force and Energy → Transverse and longitudinal waves** provides a draggable slinky and coloured coil marker. Learners drag the driving handle vertically or horizontally, generate a periodic wave or single pulse, change hand amplitude/frequency, pause, slow playback, and step by 0.1 s. A delayed boundary-history model sends disturbances to the right at a fixed comparison speed; individual coils remain near their own equilibrium positions. Labels follow real displacement extrema (crests/troughs) and coil-spacing extrema (compressions/rarefactions). A damped far end suppresses reflections in this introductory comparison. The detailed bench supports mouse, touch and keyboard controls, with a whole-spring overview on phones and a reduced-motion step mode. Per-mode observations and multiple-choice practice checks save through account-scoped `grade9-science-slinky-waves-v1[-draft]` records, export PDF, and appear in Grade 9 My lab notebooks. Draft restoration starts the animation paused.
- Grade 8 **Mixtures, Elements and Compounds → Structure of an atom** covers all first 20 elements, hydrogen to calcium, using a named isotope for each. Learners assemble a nucleus, up to four energy levels, protons (+1), neutrons (0) and electrons (−1), then explicitly check the neutral ground-state structure. Configurations include sodium (2,8,1), potassium (2,8,8,1) and calcium (2,8,8,2). The enlarged nucleus accommodates 40 nucleons and all four levels remain draggable. The workbook retains the three definitions and adds a fourth question using rendered isotope symbols: A as the upper-left superscript and Z as the lower-left subscript. Symbol practice can select any of the 20 elements without rebuilding the current atom. Four distinct visual options are provided even for hydrogen-1. New work is marked out of four; earlier three-question records remain unchanged and readable. Account-scoped `grade8-science-atom-builder-v1[-draft]` data, PDF export and the Grade 8 notebook hub preserve existing work. Keyboard, destination, touch and fit controls remain available. Mass numbers refer to chosen isotopes, not decimal average atomic weights; the third-level filling description is scoped to the first 20 ground-state elements.
- Grade 8 **Mixtures, Elements and Compounds → Temporary chemical changes** lets learners assemble two dry test tubes, a right-angled delivery tube with bung, a 250 mL beaker, a stand and clamp, and a Bunsen burner. A reusable water bottle fills a 100 mL cooling bath, and a pre-weighed 5 g sample supplies blue hydrated copper(II) sulphate. Gentle heating animates blue-to-white dehydration and colourless water condensing in the open receiver. Learners remove the delivery assembly, switch off, cool, and add water gradually to restore blue hydrated solid. The same sample can repeat the cycle; the receiver can be emptied for further repetitions. Water addition is blocked while the sample is hot or the tube is bunged. The workbook has exactly one four-choice word-equation question, with colours included and a reversible arrow. Practice feedback is out of one; wrong and corrected answers remain separate records. Drafts restore with the burner off, support mouse/touch/keyboard and reduced-motion stepping, export PDF, and appear in Grade 8 notebooks under independent `grade8-science-copper-sulphate-v1[-draft]` keys. The animation uses illustrative timing, a built-in heatproof surface and an open receiver with the delivery tip above its condensate; real experiments require teacher supervision.
- Grade 7 Electrical Energy supplies ten individually draggable, reusable numbered connecting wires on the apparatus shelf. Learners drag the wires they need onto their own bench positions, drag each loose wire plug onto a terminal, or select a wire and its two terminals, and explicitly check their own arrangement before switching on. Parallel junctions use shared terminals; crossing wires alone do not join. The collection procedure uses the shelf names Dry cells and Bulbs. A checked, closed circuit keeps its bulbs lit while learners read, record or recheck; opening the switch is required before moving apparatus or editing wires. Lighting uses the actual connected circuit: one cell is sufficient, unused apparatus can stay on the shelf, and meters are optional. Series/parallel bulb and cell arrangements are inferred from the wiring, with only connected bulbs lighting. Meter-based notebook readings still require connected instruments. The same controls apply across the simple circuit, series/parallel bulbs and series/parallel cells. Changing an arrangement preserves applicable wiring for the learner to revise.
- Grade 7 **Scientific Investigation → Microscope** offers twelve original SVG component models on a blank assembly bench. Learners freely place and move them, use undo, return parts, zoom, and adjust positions with touch or keyboard controls. There are no destination markers, snapping, hints or reference assemblies. Checking is available only after all parts have been placed; a successful build unlocks a simplified light trace and notebook recording. Drafts and observations use the existing account-scoped saving adapter and the Grade 7 notebook hub.
- Grade 7 **Scientific Investigation → Measuring current** is an independent circuit-building practical: drag the ammeter, switch, battery and leads onto a free bench; arrange them and make terminal connections without a suggested circuit. Four numbered, colour-coded leads are supplied; choose an unused lead and select two terminals, or drag between the enlarged sockets. Use the ON/OFF button on the switch or the persistent circuit control to read or reset the meter. A completed, switched-on circuit animates conventional current along the wires from battery + to −; opening the switch removes the markers. Learners can pause the animation, and reduced-motion preferences pause it initially. The three multiple-choice notebook questions cover the measured current in amperes, the definition of current and its SI unit. Entries are available in **My lab notebooks**. The protected training battery models an internal load; this four-item circuit must not be copied with an unprotected real battery.
- Open the Grade 7 **Acids, Bases, and Indicators** lesson.
- Read the lesson sections, then choose **View Experiment** for the hibiscus lab or **Open Commercial Indicators** for a separate investigation.
- In the commercial indicators lab, drag clean beakers, samples, and indicators from the shelf, or click the controls. Compare red and blue litmus paper, methyl orange, and phenolphthalein on fresh sample portions.
- Make a colour prediction, watch the test, and record your conclusion and evidence in the investigation notebook. Notebook entries remain available while navigating between experiments; **Start again** or reloading the page clears them.
- Other labs are marked **Coming soon** until they are ready.

## 🛠️ Tech Stack

- **Python 3.13** and **Django 6.0.9** — website and backend.
- **Django templates, HTML, CSS, and JavaScript** — pages and virtual lab.
- **Bootstrap** through `django-bootstrap5` — website components.
- **PostgreSQL** for deployment and **SQLite** for local development.
- **Gunicorn** — runs the website online.
- **WhiteNoise** — serves CSS, JavaScript, and other static files.
- Legacy Daraja integration remains in the codebase; the current Classes interface has no payment option.

## ⚙️ Setup

1. Clone this repository and open the project folder:

   ```powershell
   git clone https://github.com/Natiri-Spencer/Education-website.git
   cd Education-website
   ```

2. Create and activate a Python environment, then install the requirements:

   ```powershell
   py -3.13 -m venv .venv
   .venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```

3. Create your local settings file and prepare the database:

   ```powershell
   Copy-Item .env.example .env
   python manage.py migrate
   ```

4. Start the website:

   ```powershell
   python manage.py runserver
   ```

5. Open <http://127.0.0.1:8000/> in your browser.

The example `.env` settings are for local development. Keep keys and credentials in `.env`; never commit them to GitHub.

## 🌍 Deployment

For the prepared portable stack, follow [DEPLOYMENT.md](DEPLOYMENT.md). It includes configuration, private content transfer, launch checks and backups. The notes below apply when arranging equivalent services on another host.

Set these environment variables on your hosting service:

- `DJANGO_SECRET_KEY` — a private production secret.
- `DJANGO_ALLOWED_HOSTS` — your website's hostname.
- `DATABASE_URL` — your hosted PostgreSQL database.
- `CSRF_TRUSTED_ORIGINS` — your website's HTTPS address.
- `DJANGO_DEBUG=False` — turn off debug mode.
- `DJANGO_TRUST_PROXY=True` — only when a private trusted proxy sets the HTTPS forwarding header.
- `DJANGO_MEDIA_ROOT` — an absolute persistent upload directory, served separately by the proxy.
- `CACHE_URL` — a private shared Redis service for recognition caches and AI limits.

Run database migrations and collect static files during deployment:

```sh
python manage.py migrate
python manage.py collectstatic --noinput
```

The included `Procfile` starts the app with Gunicorn. Set up persistent storage for uploaded files if your hosting service does not keep local files between deployments.

### Grade 7 animated separation experiments

Mixtures includes hands-on sublimation, paper chromatography, fractional distillation and filtration alongside evaporation. Learners assemble labelled SVG apparatus from a draggable/clickable shelf and run each animated action. Animations can pause and resume; leaving an experiment pauses it. Each method has a separately saved observation notebook with marks and corrections. Filtration uses three concise questions: residue, filtrate and method, marked out of three. Other methods use two marked choices and optional written notes for teacher review. Browser local storage retains notebook entries across reloads; resetting apparatus does not erase them. Clear this notebook affects only the selected method. Verified signed-in accounts sync notes privately; guests and unverified accounts retain their own device copy. Older unowned device work requires explicit import in My Learning.

The chromatography bands are illustrative, and the distillation model produces an ethanol-rich fraction rather than claiming pure ethanol. Distillation uses electric heating, a packed column, a correctly positioned thermometer, a condenser with lower water inlet and upper outlet, and an open receiver. Sublimation separates ammonium chloride from common salt in a glass beaker, using a visible Bunsen flame and a supported cold-water round-bottom flask to collect a white deposit in a fume cupboard. Reference links are available under About this model on each shelf.

Manual verification: assemble each setup in order; run all actions; pause/resume an action; record correct and incorrect answers; change methods and return; reset apparatus; reload the page and confirm method-specific entries remain.

### Grade 7 electrical energy

Electrical Energy under Force & Energy includes a simple circuit, series/parallel bulbs, and series/parallel dry cells with a one-cell comparison. The bench starts empty. Learners predict, drag apparatus from the shelf, choose their own positions, move or rotate components, and connect the terminals. Click-then-place, touch placement, keyboard movement and return-to-shelf actions are also available. Detailed original SVG artwork represents digital meters, modular switches, dry-cell holders, screw lamps in holders, binding posts and insulated leads.

Procedures update with the chosen investigation, circuit arrangement and measurement target. Choosing series/parallel changes the challenge without arranging components or rewiring the learner's circuit. After finishing the build, the learner presses **Check my arrangement**. The switch stays disabled until the check passes; editing the circuit opens it and requires another check. Feedback covers missing equipment, overlapping apparatus, wiring and meter connections. Optional connection tips explain concepts without filling in a solution. The checker accepts alternative component orders, reversed non-polarised lamps and equivalent junction wiring. Parallel circuits support total and branch-current measurements. Predictions and evidence-based conclusions are saved alongside marked readings and remain available in My lab notebooks and printouts; old records are retained.

The model uses ideal 1.5 V cells, identical fixed 10-ohm bulbs, ideal meters and zero-resistance wires. Cells form a directly interconnected source pack, with the switch, ammeter and lamps freely ordered in the external circuit. Apparatus position is independent of electrical connectivity. The switch must control every lamp. Brightness follows relative electrical power. The virtual checker prevents energising short circuits and incorrectly connected meters; discharge time and real filament temperature are not modelled. Source links are under About this model. The apparatus drawings represent modern school equipment rather than a particular manufacturer's product.

Run the circuit, learner workflow, notebook and solar-regression checks with `node --test educations/js_tests/electrical_model.test.cjs educations/js_tests/electrical_ui.test.cjs educations/js_tests/lab_notebooks.test.cjs educations/js_tests/energy_sources.test.cjs`.

### Grade 7 lab notebooks

My lab notebooks in the Grade 7 dashboard lists all 15 investigations, including apparatus identification, both indicator experiments, all five separation methods, the three magnetism tests and the four electrical investigations. It reads the existing experiment notebooks without replacing their records. Students can add a written observation or conclusion for teacher review, and print all notebooks with their saved work or blank tables for experiments not yet recorded.

Apparatus choices and hibiscus classifications now have saved marks and corrections. Evaporation and commercial-indicator records also persist across page reloads and apparatus resets. Each notebook has its own storage; clearing one does not clear the others. Storage is separated by account, with private online sync for verified accounts and an offline recovery copy. Guest work remains device-only. Run notebook checks with `node --test educations/js_tests/lab_notebooks.test.cjs`.

Sources of energy (Electrical Energy): assemble a solar panel and bulb circuit, connect two wires, and compare uncovered, partly covered and fully covered panel observations. The saved notebook checks brightness and conclusions. Shading is a qualitative teaching model.

Grade 7 Mathematics has seven lesson tabs for Geometrical Constructions and Volume and Capacity. Procedure & Experiment opens a native SVG workspace: draggable/rotatable instruments, point/line/angle/circle drawing, measurements, erasing, undo/redo, zoom and guided equilateral triangle, perpendicular bisector and angle bisector constructions. Volume and Capacity uses adjustable inside dimensions and water levels. Experiment notes and pre-assessment ideas are saved separately in this browser for each topic.

Geometry activity menu: basic constructions; 60 and 30 degree angles; isosceles triangles by SSS and equal base angles; an equilateral triangle; scalene triangles by SSS and SAS; circles and concentric circles. Each activity has a procedure checklist and separate browser notebook. Existing free drawing and bisector exercises remain available.

Volume and Capacity now has a three-column workspace and six activities: cubes/cuboids, cylinders (pi = 3.142), fixed measurements, metric unit conversion, choosing measurement units, and volume versus capacity. Measurement buttons align a draggable ruler to edges. Sliders change the solids and water level; student answers are verified and recorded with corrections in separate activity notebooks. The built-in calculator parses arithmetic without evaluating code.

Grade 8 Integrated Science has its own dashboard, seven lesson tabs, procedure/workbench/shelf layout and seven separate notebooks across four experiments. Oxygen is prepared with hydrogen peroxide and manganese(IV) oxide, collected over water after purging air and tested with a glowing splint. Osmosis compares raw/boiled potato cups, salt-permeable Visking tubing, a retained-solute control and tubing in potato holders. Diffusion compares potassium manganate(VII) in cool and uniformly warm still water. Elements and Compounds compares iron, sulfur, their unheated mixture and cooled iron(II) sulfide after Bunsen heating on a tripod and wire gauze. Animations are qualitative, can be paused/replayed, and respect reduced-motion preferences.

Static asset packaging: vendored jsPDF and PDF.js retain their licenses; dangling debug source-map comments were removed because their optional map files are not bundled, allowing manifest collection to complete.
