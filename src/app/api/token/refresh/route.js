import { kv } from '@vercel/kv'
import { NextResponse } from 'next/server'

const client_id = '3719'
const client_secret = process.env.MELHOR_ENVIO_CLIENT_SECRET

const telegramUrl = 'https://api.telegram.org'
const telegramToken = process.env.TELEGRAM_BOT_TOKEN
const telegramChatId = '@menvioalerts'

export const GET = async () => {

    const latestResponse = await kv.get('latestResponseContent')
    const refresh_token = latestResponse.refresh_token

    const refreshToken = async grant_type => {
        return await fetch('https://sandbox.melhorenvio.com.br/oauth/token', {
            method: 'POST',
            body: JSON.stringify({
                grant_type,
                client_id,
                client_secret,
                refresh_token
            }),
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'User-Agent': 'Sandbox Beviamo (contato@teste.com)'
            },
            cache: 'no-store'
        })
    }

    const sendMessage = async message => {
        await fetch(`${telegramUrl}/bot${telegramToken}/sendMessage?chat_id=${telegramChatId}&text=${message}`)
    }

    const res = await refreshToken('refresh_token')
    const json = await res.json()
    
    if (res.status === 200) {
        
        await sendMessage('Novo token gerado com sucesso.')
        
        await kv.set('latestResponseContent', json)
        await kv.set('latestResponseDatetime', new Date().toISOString())
        await kv.set('latestResponseStatusCode', res.status)
    }

    if (res.status === 400 || res.status === 401) {
        await sendMessage(json.error_description)

        await kv.set('latestErrorContent', json)
        await kv.set('latestErrorDatetime', new Date().toISOString())
        await kv.set('latestErrorStatusCode', res.status)
    }

    return NextResponse.json({
        ...json,
        latestResponse,
        refresh_token
    })
}
