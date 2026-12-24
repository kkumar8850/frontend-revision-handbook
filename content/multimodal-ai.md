@@ ae-vision | Multimodal AI: vision, documents and images
#why
Many AI products read screenshots, invoices, photos and PDFs. Interviewers ask how vision-language models work, when to use them over classic OCR, and how to extract reliable data from documents.
#model
A vision-language model is a **reader who can also look at pictures**. An image encoder turns the picture into tokens the language model understands, so it can describe, compare and answer questions about what it sees.
#body
### How vision-language models work

1. An **image encoder** (often a vision transformer) splits the image into patches and turns them into vectors.
2. A projection layer maps those vectors into the language model's token space.
3. The language model reads image tokens and text together and writes the answer.

Images cost tokens too, often hundreds to over a thousand per image depending on size and detail settings. Resize images to what the task needs.

### Common tasks

| Task | Example |
|---|---|
| Description and Q and A | "What's wrong in this screenshot?" |
| Document extraction | Invoice number, date, total from a PDF |
| Charts and tables | Read values from a chart image |
| Comparison | "Do these two product photos show the same item?" |
| UI understanding | Agents that read and click on screens |

### Documents: OCR or a vision model

| Classic OCR plus rules | Vision-language model |
|---|---|
| Cheap, fast, predictable | Understands layout, tables and handwriting better |
| Breaks on new layouts | Handles new layouts without new rules |
| Gives text, not meaning | Can return structured fields directly |
| No hallucination of text | Can misread or invent values |

A common design is **both**: OCR or a PDF text layer for exact text, a vision model for layout and fields, and validation rules (totals add up, dates are valid, GSTIN or invoice number format matches).

### Reliable extraction

- Ask for **structured output** with a schema.
- Validate fields in code and flag low-confidence results for review.
- Keep the page image and coordinates, so a reviewer can check quickly.
- Build an eval set of real documents, including blurry scans and rotated pages.

### Image generation

Diffusion models start from noise and remove it step by step, guided by the text prompt. Products use them for marketing images, design drafts and illustrations. Engineering concerns: cost per image, content safety filters, licensing of training data and outputs, and labelling AI-generated images where required.

### Multimodal embeddings

Models such as CLIP put images and text in the same vector space. You can search photos with words ("red saree with gold border") or find similar images, using the same vector database patterns as text RAG.
#pit
Sending full-resolution images every time :: Images cost many tokens. Resize to what the task needs.
Trusting extracted numbers without checks :: Vision models can misread values. Validate totals, formats and dates in code.
Replacing OCR entirely for clean digital PDFs :: The text layer is exact and free. Use it, and add a model for layout and meaning.
Evaluating on clean sample documents only :: Real scans are blurry and rotated. Test on real ones.
#iq
How does a vision-language model process an image? :: An image encoder splits the image into patches and turns them into vectors, a projection maps them into the language model's token space, and the model reads them together with the text.
When would you use a vision-language model instead of OCR? :: For varied layouts, tables, handwriting and when you need structured meaning, not only text. For clean digital PDFs or fixed forms, OCR or the text layer is cheaper and exact, and often both are combined.
How do you extract data reliably from invoices with an LLM? :: Use structured output with a schema, combine it with OCR or the PDF text layer, validate fields such as totals, dates and ids in code, and send low-confidence results to human review.
What is CLIP used for? :: It maps images and text into the same embedding space, enabling search of images with text, finding similar images and zero-shot image classification.
How do diffusion models generate images? :: They start from random noise and remove noise step by step, guided by the text prompt, until an image appears.
What affects the cost of sending images to a multimodal model? :: Image size and detail setting, which decide how many tokens the image becomes, plus the number of images per request.
#take
- Image encoder, projection, language model.
- Images cost tokens: resize.
- OCR for exact text, a vision model for layout and meaning.
- Validate extracted fields in code.
#check
An invoice extractor sometimes reports a total that doesn't match the line items. Best fix? || Higher temperature || *Validate that line items add up and flag mismatches for review || Use larger images only || Remove the schema :: Code checks catch misread numbers.
What does CLIP make possible? || Faster text generation || *Searching images with text in a shared vector space || Speech recognition || Quantization :: Images and text share one embedding space.
#cards
Part of a vision-language model that turns image patches into vectors :: Image encoder
Model family that generates images by removing noise :: Diffusion models
Model that embeds images and text in one space :: CLIP

@@ ae-speech | Speech and voice agents
#why
Voice assistants, call-centre bots and meeting tools are common AI products. Interviewers ask how a voice agent is built, where the latency goes, and how you handle interruptions.
#model
A voice agent is a **phone call with an interpreter in the middle**: one ear turns speech into text, a brain decides what to say, and a mouth turns the answer back into speech. Every hand-off adds a pause, and people notice pauses of more than about a second.
#body
### Two architectures

| Pipeline (cascade) | Speech-to-speech |
|---|---|
| Speech-to-text, then LLM, then text-to-speech | One model hears audio and speaks audio |
| Pick the best model for each step | Lower latency, keeps tone and emotion |
| Easy to log, test and add tools | Harder to inspect and control |
| More hand-offs, more latency | Fewer providers and voices to choose from |

Many production systems still use the pipeline because it's easier to debug, add tools to and keep on-script.

### The pieces

- **Speech-to-text (STT)**: models such as Whisper and streaming STT services. Watch accuracy on accents, names, numbers and mixed languages like Hinglish.
- **Voice activity detection (VAD)**: decides when the user has started and stopped speaking.
- **Turn detection**: decides when the user is done, not just pausing.
- **LLM**: short, spoken-style answers. Long paragraphs sound unnatural.
- **Text-to-speech (TTS)**: natural voices, with streaming so speech starts before the full answer exists.

### Where the latency goes

A natural conversation needs a reply in roughly under a second. Budget it: end-of-speech detection, STT, time to first LLM token, TTS first audio and network. To cut it:

- **Stream** every step: partial transcripts in, tokens out, audio out.
- Start TTS on the first sentence, not the whole answer.
- Use a fast model for the spoken reply, and slower tools in the background with a filler line.
- Keep servers close to users, and use WebRTC or efficient streaming.

### Interruptions

People interrupt ("no, the other order"). The agent must **stop speaking** at once (barge-in), drop the rest of its planned answer, and treat the new speech as the next turn. Good echo cancellation keeps the agent from hearing itself.

### Phone and production details

- Telephony audio is low quality (8 kHz), so test STT on real call audio.
- Confirm numbers, dates and names back to the caller.
- Hand over to a person on request, on repeated failure, or for sensitive cases.
- Record and transcribe only with consent, and redact personal data in logs.

### Evaluating voice agents

Measure word error rate of STT, response latency at p50 and p95, task completion, interruption handling, and listen to real calls regularly. Text evals alone miss the problems people hear.
#pit
Waiting for the full answer before speaking :: The pause feels broken. Stream TTS from the first sentence.
Long, written-style answers :: They sound robotic when spoken. Ask for short, conversational replies.
Ignoring interruptions :: The agent talks over the caller. Support barge-in and stop at once.
Testing STT on clean studio audio :: Phone audio and accents are much harder. Test on real calls.
#iq
How is a voice agent built? :: Usually as a pipeline: voice activity detection and speech-to-text turn audio into text, an LLM decides the reply, and text-to-speech speaks it, with every step streaming. Speech-to-speech models are an alternative with lower latency.
How do you reduce latency in a voice agent? :: Stream every step, start speaking from the first sentence, use a fast model for the spoken reply, run slow tools in the background with a short filler line, and keep servers close to users.
What is barge-in? :: The ability for a user to interrupt the agent. The agent must stop speaking immediately, drop its planned answer and treat the new speech as the next turn.
What is voice activity detection? :: A component that detects when someone starts and stops speaking, used to know when to listen, when to stop the agent and when a turn may be over.
Pipeline or speech-to-speech for a voice agent? :: A pipeline is easier to debug, log, test and connect to tools. Speech-to-speech is faster and keeps tone but is harder to control. Many production systems still use pipelines.
How do you evaluate a voice agent? :: Measure speech-to-text word error rate, reply latency at p50 and p95, task completion and interruption handling, and review real call recordings regularly.
#take
- STT, LLM, TTS, all streaming.
- Reply in under about a second.
- Support barge-in.
- Test on real call audio.
#check
Callers complain about long silences before the agent answers. What helps most? || Longer answers || *Streaming every step and starting speech from the first sentence || Higher STT accuracy only || Recording calls :: Latency comes from waiting at each hand-off.
What should happen when the caller starts speaking while the agent is talking? || Keep talking to finish the sentence || *Stop speaking at once and listen || Raise the volume || End the call :: That's barge-in.
#cards
Detects when someone starts and stops speaking :: Voice activity detection (VAD)
User interrupting the agent mid-sentence :: Barge-in
Common metric for speech-to-text accuracy :: Word error rate (WER)
