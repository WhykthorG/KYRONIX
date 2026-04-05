# Search Recipes

Use these commands from the skill directory.

## Start Broad

Use `--design-system` when the user wants a new direction, a redesign, or a complete visual recommendation.

```bash
python scripts/search.py "fintech dashboard trustworthy calm" --design-system -p "Ledger Flow"
python scripts/search.py "travel landing immersive premium" --design-system -p "Northbound" --format markdown
```

## Go Narrow

Use `--domain` when the user is asking a specific question.

```bash
python scripts/search.py "editorial bold minimal" --domain style
python scripts/search.py "luxury fashion palette" --domain color
python scripts/search.py "friendly geometric sans pairing" --domain typography
python scripts/search.py "checkout form validation and feedback" --domain ux
python scripts/search.py "analytics comparison chart" --domain chart
python scripts/search.py "lucide navigation icons" --domain icons
```

## Match The Stack

Use `--stack` when recommendations need to fit a specific implementation target.

```bash
python scripts/search.py "forms loading states and accessibility" --stack nextjs
python scripts/search.py "list virtualization and rerender control" --stack react
python scripts/search.py "safe areas and navigation" --stack react-native
```

## Persist Reusable Guidance

Use persistence only when the result should become a reusable design-system artifact.

```bash
python scripts/search.py "education product structured warm" --design-system --persist -p "Classroom Pro"
python scripts/search.py "education product structured warm" --design-system --persist -p "Classroom Pro" --page dashboard
```

This creates a `design-system/<project>/MASTER.md` file and, when requested, a page-specific override file.

## Query Tips

- Combine product type, tone, and density in one query.
- Prefer concrete adjectives over vague words like "nice" or "modern".
- If results are weak, rephrase the query instead of forcing the top hit.
- Treat the search output as decision support, not final truth.
