import { useEffect, useState } from 'react'
import { fetchLocations, countStationsByLocation } from '../services/locationService.js'

// Active locations plus approved-station counts for the carousel badges.
export function useLocations() {
  const [locations, setLocations] = useState([])
  const [stationCounts, setStationCounts] = useState({})
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([fetchLocations(), countStationsByLocation()])
      .then(([locs, counts]) => {
        setLocations(locs)
        setStationCounts(counts)
      })
      .catch((e) => setError(e.message))
  }, [])

  return { locations, stationCounts, error }
}
