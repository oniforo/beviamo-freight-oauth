import { kv } from '@vercel/kv'
import { NextResponse } from 'next/server'

const client_id = '3719'
const client_secret = process.env.MELHOR_ENVIO_CLIENT_SECRET
const redirect_uri = 'https://melhor-envio-oauth.vercel.app/authorized'

const telegramUrl = 'https://api.telegram.org'
const telegramToken = process.env.TELEGRAM_BOT_TOKEN
const telegramChatId = '@menvioalerts'

export const GET = async request => {

    const code = request.nextUrl.searchParams.get('code')

    const getToken = async grant_type => {
        return await fetch('https://sandbox.melhorenvio.com.br/oauth/token', {
            method: 'POST',
            body: JSON.stringify({
                client_id,
                client_secret,
                code,
                grant_type,
                redirect_uri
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

    const res = await getToken('authorization_code')
    const json = await res.json()
    
    if (res.status === 200) {
        await sendMessage('Primeiro token gerado com sucesso.')
        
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

    return NextResponse.json(json)
}
