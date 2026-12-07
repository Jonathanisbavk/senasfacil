<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Application rules
- Keep the MVP client-side with React state and native browser speech/video APIs to avoid service costs and audio persistence.
- Separate the typed sign catalog, exact-expression matcher, speech input and sequence player so verified languages and media can be added without coupling interpretation to playback.

- Sign media ships in public/signs/ with attribution; there is no user importer (users must never upload resources).
- textToSignSequence is the only text→sequence engine (text and voice share it); unverified words fall back to LSP fingerspelling, labeled as such.
