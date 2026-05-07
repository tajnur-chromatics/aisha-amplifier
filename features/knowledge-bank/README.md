# Knowledge Bank

Manage knowledge sources (URLs, text) that get processed into chunks for AI-powered content generation. Users add knowledge items, the backend extracts and chunks content, and the processed knowledge feeds into AI training.

## Routes

| Route | Description |
|-------|-------------|
| `/brands/{id}/knowledge-bank` | List page with category sidebar + searchable table |
| `/brands/{id}/knowledge-bank/new?type=url\|text` | Create page (URL import or text input) |
| `/brands/{id}/knowledge-bank/{itemId}` | Detail/edit page with chunks viewer |

## Architecture

```
features/knowledge-bank/
  types/index.ts                      # Enums, interfaces, label maps
  services/knowledge-bank.service.ts  # API calls (CRUD + chunks)
  hooks/use-knowledge-bank.ts         # React Query hooks with cache invalidation
  components/
    knowledge-bank-container.tsx       # Two-panel layout (sidebar + table)
    category-sidebar.tsx              # Category filter sidebar
    knowledge-items-table.tsx         # Searchable, filterable items list
    knowledge-status-badge.tsx        # Status indicator (Pending/Processing/Ready/Failed)
    new-knowledge-button.tsx          # Dropdown to create new items
    create-knowledge-item.tsx         # Create form (URL or text)
    knowledge-item-detail.tsx         # Detail page with edit form + chunks
```

## Enums

- **KnowledgeSourceType**: Url (0), Pdf (1), Text (2), Doc (3)
- **KnowledgeCategory**: BrandGuideline (0), ProductDescription (1), InternalNote (2), CompetitorInfo (3), TargetAudience (4), General (5)
- **KnowledgeItemStatus**: Pending (0), Processing (1), Ready (2), Failed (3)

## API Endpoints

- `GET /KnowledgeBank` - List with pagination (via response header), filters: BrandId, Category, Status, SearchTerm, PageNumber, PageSize
- `GET /KnowledgeBank/{id}` - Single item detail
- `POST /KnowledgeBank` - Create item
- `PUT /KnowledgeBank` - Update item (title, category, page)
- `DELETE /KnowledgeBank/{id}` - Delete item (204)
- `GET /KnowledgeBank/{id}/chunks` - Get processed chunks

## Notes

- File upload (PDF, Word, text files) is stubbed in the UI dropdown as "Coming soon" pending backend file upload API clarification
- Chunks section only displays when item status is Ready
- Category sidebar is hidden on mobile (< lg breakpoint)
- Pagination uses the same response header pattern as Product Studio brand assets
