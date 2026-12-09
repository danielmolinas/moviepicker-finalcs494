# Scriptd

Scriptd is a CS494 project for discovering movies through dialogue. Search for a word or phrase, browse matching lines, and reveal the movie when a quote catches your interest.

**Live Demo:** [scriptd-finalcs494.vercel.app](https://scriptd-finalcs494.vercel.app/)

- Search matches whole words and phrases, ignoring capitalization.
- **Next Quote** looks for a match from a different movie.
- **Reveal Movie** shows the title, artwork, movie details, and a trailer when one is available.

Scriptd supports 610 movies and 300,752 searchable lines of dialogue from the Cornell Movie-Dialogs Corpus.

Built with Next.js, TypeScript, Material UI, Supabase, and the TMDB API. Deployed on Vercel, with movie artwork rendered using Next.js Image components.

## Run locally

Use Node.js 24 and npm. Install the dependencies with `npm ci`.

Create a `.env.local` file in the project root with your Supabase and TMDB credentials.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
TMDB_READ_ACCESS_TOKEN=
```

Keep `.env.local` private. Search and reveal require a Supabase project populated with Scriptd's movies and quotes. The database schema and search function are in [supabase/migrations](supabase/migrations). The raw Cornell corpus is kept locally under `data/cornell/`.

The database import, mapping, and validation scripts also require a `DATABASE_URL` environment variable.

```bash
npm run dev
```

Open [localhost:3000](http://localhost:3000). To check changes, run `npm run lint` and `npm run build`.

## Credits

- Dialogue from the [Cornell Movie-Dialogs Corpus](https://www.cs.cornell.edu/~cristian/Cornell_Movie-Dialogs_Corpus.html).
- Movie data and artwork from [The Movie Database](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB.