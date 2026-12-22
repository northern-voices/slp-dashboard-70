import { Navigate, useLocation, useParams, type Params } from 'react-router-dom'

type RouteParams = Readonly<Params<string>>

interface RedirectWithParamsProps {
  to: (params: RouteParams) => string
}

const RedirectWithParams = ({ to }: RedirectWithParamsProps) => {
  const params = useParams()
  const location = useLocation()

  const newPathname = to(params)

  // Keep the query string (?studentId=...) and router state (e.g. { from: 'screenings' })  so old links behave exactly like new ones
  return (
    <Navigate
      to={{ pathname: newPathname, search: location.search, hash: location.hash }}
      state={location.state}
      replace
    />
  )
}

export default RedirectWithParams
