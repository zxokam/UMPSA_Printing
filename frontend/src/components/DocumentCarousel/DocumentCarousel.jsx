import { useCallback, useEffect, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import { ChevronLeft, ChevronRight, FileText } from 'lucide-react'
import './DocumentCarousel.css'

// Horizontal swipeable document carousel (embla) with prev/next controls and
// a count indicator. Slides are provided by the parent via `renderSlide(doc)`.
export default function DocumentCarousel({ docs, renderSlide }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false, align: 'start' })
  const [index, setIndex] = useState(0)

  const onSelect = useCallback(() => {
    if (emblaApi) setIndex(emblaApi.selectedScrollSnap())
  }, [emblaApi])

  useEffect(() => {
    if (!emblaApi) return
    onSelect()
    emblaApi.on('select', onSelect)
    return () => emblaApi.off('select', onSelect)
  }, [emblaApi, onSelect])

  if (!docs?.length) return null
  return (
    <div className="doc-carousel">
      <div className="doc-carousel__viewport" ref={emblaRef}>
        <div className="doc-carousel__track">
          {docs.map((doc) => (
            <div className="doc-carousel__slide" key={doc.id ?? doc.file_name}>
              {renderSlide(doc)}
            </div>
          ))}
        </div>
      </div>
      <div className="doc-carousel__controls">
        <button
          type="button"
          className="doc-carousel__arrow"
          onClick={() => emblaApi?.scrollPrev()}
          disabled={index === 0}
          aria-label="Previous document"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="doc-carousel__count">
          <FileText size={14} /> {index + 1} / {docs.length}
        </span>
        <button
          type="button"
          className="doc-carousel__arrow"
          onClick={() => emblaApi?.scrollNext()}
          disabled={index === docs.length - 1}
          aria-label="Next document"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  )
}
