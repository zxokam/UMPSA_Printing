import { useEffect, useState } from 'react'
import { fetchPrintDocuments, updateDocumentStatus } from '../../../../services/orderService.js'
import StackedCards from '../../../../components/StackedCards/StackedCards.jsx'
import DocumentPreview from '../../../../components/DocumentPreview/DocumentPreview.jsx'
import Button from '../../../../components/Button/Button.jsx'
import EmptyState from '../../../../components/EmptyState/EmptyState.jsx'
import './FacultyMain.css'

// Faculty staff Main: the printing queue as stacked document cards.
export default function FacultyMain() {
  const [docs, setDocs] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    fetchPrintDocuments().then(({ data, error }) => {
      if (error) setError(error.message)
      else setDocs(data ?? [])
    })
  }, [])

  async function setStatus(docId, status) {
    const { error } = await updateDocumentStatus(docId, status)
    if (!error) {
      setDocs((prev) => prev.map((d) => (d.id === docId ? { ...d, status } : d)))
    } else {
      setError(error.message)
    }
  }

  return (
    <div className="page">
      <h1>Printing queue</h1>
      {error && <p className="error-note">{error}</p>}
      {docs.length === 0 && <EmptyState title="No documents submitted yet." />}
      <StackedCards
        docs={docs}
        renderActions={(doc) => (
          <div className="row">
            <DocumentPreview path={doc.storage_path} fileName={doc.file_name} />
            <Button onClick={() => setStatus(doc.id, 'printing')}>Printing</Button>
            <Button onClick={() => setStatus(doc.id, 'ready')}>Ready</Button>
            <Button onClick={() => setStatus(doc.id, 'collected')}>Collected</Button>
          </div>
        )}
      />
    </div>
  )
}
