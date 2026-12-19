# PersonaEdit

PersonaEdit evaluates image editing that recovers personal entities, attribute preferences and placement habits from everyday interactions.

The current instruction version is **v3**: 100 personas, 1,000 distinct source images and 1,000 paired user requests and personalized underlying commands, containing 2116 operations. Each request has two or three operations. English is the task language; Chinese supports review.

Requests express personal goals using the existing person and scene context. The underlying layer records standard operations, personalized parameters, resolved values and evidence. Only the user request is evaluation wording; profiles and resolved annotations contain answers. Everyday histories and edited outputs have not yet been constructed.

- [Data and schema](benchmark/README.md)
- [Sources](benchmark/SOURCES.md)

Only the latest profiles, instructions and active images are published. Earlier versions remain in the internal archive. Basic biographies, non-global knowledge and source/reference images are preserved. All 125 global finishing options apply independently of image subject or scene; an explicit request selects the applicable option. Existing global reuse adds at most two tasks per persona.

Assistant semantic and structural checks are complete; independent human review remains pending. Dataset revision: `e5a959d8a4c9b869`.
