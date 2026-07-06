# Run

1. Run `npm install` at root level
2. Go inside moc-server folder & run `npm install` then `npm run mock`
3. Run frontend with `npm run dev`
4. Passes tests `npm test -- --runInBand`

## GitHub deployed Link
If accessing deployed url from github please run mock-server first under app/ `npm run mock`

## Notes

- Mock server: `app/mock-server/` on `http://localhost:4000`
- API base override: `NEXT_PUBLIC_API_BASE_URL`
- Task cache: latest loaded list is restored from IndexedDB, then revalidated
- Verified with `npm test -- --runInBand` and `npx.cmd tsc --noEmit`

## env.local
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_WS_URL=http://localhost:4000/ws

## page.tsx

un-comment TaskTicker component to view it

