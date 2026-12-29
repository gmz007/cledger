import { useState } from 'react';
import { Pagination } from 'cledger';

export function Basic() {
  const [page, setPage] = useState(1);

  return (
    <Pagination page={page} pageSize={12} total={1204} onPageChange={setPage} />
  );
}
