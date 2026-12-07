import { Document, Font, Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import { event } from '../../content/event.js'
import { invitationContent } from '../../content/invitation.js'

// Polices embarquées (fichiers locaux dans /public/fonts) pour un rendu fiable à l'impression.
Font.register({ family: 'Playfair', src: '/fonts/PlayfairDisplay-Regular.ttf', fontWeight: 400 })
Font.register({ family: 'Playfair', src: '/fonts/PlayfairDisplay-Bold.ttf', fontWeight: 700 })
Font.register({ family: 'Inter', src: '/fonts/Inter-Regular.ttf', fontWeight: 400 })
Font.register({ family: 'Inter', src: '/fonts/Inter-SemiBold.ttf', fontWeight: 600 })

const colors = {
  ivory: '#FAF7F2',
  sand: '#D9C4A3',
  palm: '#2E5B3C',
  ink: '#1B2A24',
  stone: '#8E8E87',
}

const styles = StyleSheet.create({
  page: {
    backgroundColor: colors.ivory,
    padding: 34,
    fontFamily: 'Inter',
    color: colors.ink,
  },
  frame: {
    flex: 1,
    borderWidth: 0.8,
    borderColor: colors.sand,
    padding: 28,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inner: {
    width: '100%',
    alignItems: 'center',
  },
  monogram: { fontFamily: 'Playfair', fontSize: 18, color: colors.palm, letterSpacing: 3 },
  rule: { width: 40, height: 0.8, backgroundColor: colors.sand, marginVertical: 10 },
  headline: {
    fontSize: 9,
    color: colors.stone,
    letterSpacing: 2,
    textTransform: 'uppercase',
    textAlign: 'center',
    marginTop: 6,
  },
  guestName: {
    fontFamily: 'Playfair',
    color: colors.palm,
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 6,
  },
  couple: {
    fontFamily: 'Playfair',
    fontSize: 30,
    color: colors.palm,
    textAlign: 'center',
    marginTop: 4,
  },
  amp: { color: colors.sand },
  welcome: {
    fontSize: 9.5,
    color: colors.ink,
    textAlign: 'center',
    marginTop: 14,
    lineHeight: 1.6,
    maxWidth: 320,
  },
  events: { marginTop: 18, width: '100%' },
  eventRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 0.5,
    borderBottomColor: colors.sand,
    paddingVertical: 7,
  },
  eventLabel: { fontSize: 9, color: colors.ink, fontFamily: 'Inter', fontWeight: 600, width: '45%' },
  eventDate: { fontSize: 8.5, color: colors.ink, width: '35%', textAlign: 'center' },
  eventTime: { fontSize: 8.5, color: colors.stone, width: '20%', textAlign: 'right' },
  venue: { marginTop: 16, alignItems: 'center' },
  venueName: { fontSize: 10, color: colors.palm, fontFamily: 'Inter', fontWeight: 600 },
  venueAddr: { fontSize: 8.5, color: colors.stone, marginTop: 3, textAlign: 'center' },
  meta: { marginTop: 14, alignItems: 'center' },
  metaText: { fontSize: 8.5, color: colors.ink, marginTop: 3, textAlign: 'center' },
  footer: { width: '100%', alignItems: 'center', marginTop: 10 },
  qr: { width: 64, height: 64, marginBottom: 6 },
  rsvpNote: { fontSize: 7.5, color: colors.stone, textAlign: 'center', marginTop: 4 },
  hashtag: { fontSize: 9, color: colors.palm, marginTop: 6, letterSpacing: 1 },
})

// Ajuste la taille du nom selon sa longueur pour qu'il tienne sur la carte.
function guestNameSize(name = '') {
  const len = name.length
  if (len > 42) return 16
  if (len > 30) return 20
  if (len > 22) return 24
  return 28
}

export default function InvitationPdf({ guestName, seats = 1, qrDataUrl }) {
  const safeName = (guestName || '').slice(0, 60)

  return (
    <Document title={`Invitation - ${safeName}`} author={`${event.couple.displayName}`}>
      <Page size="A5" style={styles.page}>
        <View style={styles.frame}>
          <View style={styles.inner}>
            <Text style={styles.monogram}>{event.couple.monogram}</Text>
            <View style={styles.rule} />
            <Text style={styles.headline}>{invitationContent.card.headline}</Text>
            <Text style={styles.couple}>
              {event.couple.groom} <Text style={styles.amp}>&amp;</Text> {event.couple.bride}
            </Text>

            <View style={[styles.rule, { marginTop: 14 }]} />
            <Text style={[styles.guestName, { fontSize: guestNameSize(safeName) }]}>{safeName}</Text>
            <Text style={{ fontSize: 8.5, color: colors.stone }}>
              {seats} {invitationContent.card.placesLabel}
            </Text>
            <View style={styles.rule} />

            <Text style={styles.welcome}>{invitationContent.card.welcome}</Text>

            <View style={styles.events}>
              {event.events.map((ev) => (
                <View key={ev.id} style={styles.eventRow}>
                  <Text style={styles.eventLabel}>{ev.label}</Text>
                  <Text style={styles.eventDate}>{ev.dateLabel}</Text>
                  <Text style={styles.eventTime}>{ev.timeLabel}</Text>
                </View>
              ))}
            </View>

            <View style={styles.venue}>
              <Text style={styles.venueName}>{event.venue.name}</Text>
              <Text style={styles.venueAddr}>
                {event.venue.address}
                {event.venue.city && event.venue.city !== 'Ville à compléter' ? ` — ${event.venue.city}` : ''}
              </Text>
            </View>

            <View style={styles.meta}>
              <Text style={styles.metaText}>
                {invitationContent.card.dressCodeLabel} : {invitationContent.card.dressCode}
              </Text>
            </View>
          </View>

          <View style={styles.footer}>
            {qrDataUrl ? <Image src={qrDataUrl} style={styles.qr} /> : null}
            <Text style={styles.rsvpNote}>{invitationContent.card.rsvpNote}</Text>
            <Text style={styles.hashtag}>{event.couple.hashtag}</Text>
          </View>
        </View>
      </Page>
    </Document>
  )
}
