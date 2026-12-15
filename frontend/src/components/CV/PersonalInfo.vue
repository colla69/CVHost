<template>
  <section class="card lg-card">
    <h2 class="card-head lg-eyebrow">{{ t.heading }}</h2>
    <dl class="rows">
      <div v-for="item in infos" :key="$tr(item.name)" class="row">
        <dt>{{ $tr(item.name) }}</dt>
        <dd>
          <a v-if="item.href" :href="item.href" :target="item.external ? '_blank' : null"
             :rel="item.external ? 'noopener noreferrer' : null">{{ $tr(item.value) }}</a>
          <span v-else>{{ $tr(item.value) }}</span>
        </dd>
      </div>
    </dl>
  </section>
</template>

<script>
import { pick } from '@/i18n'

const COPY = {
  en: {
    heading: 'Details'
  },
  de: {
    heading: 'Eckdaten'
  },
  it: {
    heading: 'Informazioni'
  }
}

export default {
  name: 'PersonalInfo',
  data () {
    return {
      infos: [
        {
          name: { en: 'Based in', de: 'Standort', it: 'Con base a' },
          value: { en: 'Munich, Germany', de: 'München, Deutschland', it: 'Monaco di Baviera, Germania' }
        },
        {
          name: { en: 'Email', de: 'E-Mail', it: 'E-mail' },
          value: 'a.colarietitosti@googlemail.com',
          href: 'mailto:a.colarietitosti@googlemail.com'
        },
        {
          name: 'GitHub',
          value: 'github.com/colla69',
          href: 'https://github.com/colla69',
          external: true
        },
        {
          name: 'LinkedIn',
          value: 'actosti',
          href: 'https://www.linkedin.com/in/actosti/',
          external: true
        }
      ]
    }
  },
  computed: {
    t () {
      return pick(COPY)
    }
  }
}
</script>

<style scoped>
.card {
  padding: 1.25rem;
}

.card-head {
  margin-bottom: 0.75rem;
  color: var(--lg-accent);
}

.rows {
  margin: 0;
}

.row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.125rem;
  padding: 0.75rem 0;
  border-top: 1px solid var(--lg-rule);
}

.row:first-child {
  border-top: none;
}

@media (min-width: 480px) {
  .row {
    grid-template-columns: 7rem minmax(0, 1fr);
    gap: 1rem;
    align-items: baseline;
  }
}

.row dt {
  font-family: var(--lg-mono);
  font-size: 0.625rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--lg-faint);
}

.row dd {
  margin: 0;
  color: var(--lg-ink);
  font-size: 0.9375rem;
  overflow-wrap: anywhere;
}

.row dd a {
  color: var(--lg-accent);
  text-decoration: none;
  border-bottom: 1px solid currentColor;
}

.row dd a:hover {
  opacity: 0.75;
}

</style>
