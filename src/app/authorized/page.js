'use client'

import { useEffect, useState } from 'react'

const Page = ({ searchParams }) => {

    const [code, setCode] = useState()

    useEffect(() => {
        const getToken = async () => {            
            setCode(searchParams.code)
            await fetch(`/api/token/generate?code=${code}`)
        }
        getToken()
    }, [code])

    return (
        <>
            <div>code (searchParams): {searchParams.code}</div>
            <div>code (useEffect): {code}</div>
        </>
    )
}

export default Page