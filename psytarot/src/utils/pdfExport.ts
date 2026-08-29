import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { ReadingRecord, TarotCardData, MACCardData } from '../types/tarot';

/**
 * Generates and downloads a high-resolution, multi-page branded PDF report of a Tarot/MAC reading.
 */
export async function exportReadingToPDF(record: ReadingRecord, userName?: string): Promise<void> {
  // Create an off-screen printable DOM container styled with crisp typography and dark/light contrast
  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.left = '-9999px';
  container.style.top = '0';
  container.style.width = '800px';
  container.style.backgroundColor = '#0b0914';
  container.style.color = '#f8fafc';
  container.style.padding = '36px';
  container.style.fontFamily = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  container.style.boxSizing = 'border-box';
  container.style.zIndex = '-1000';

  const dateStr = record.date || new Date().toLocaleDateString('ru-RU');
  const clientName = userName || 'Практик / Клиент';

  // Build HTML representation of cards
  let cardsHtml = '';
  record.drawnCards.forEach((drawn, idx) => {
    const card = drawn.card;
    const isTarot = card && 'suit' in card;
    const tarotCard = isTarot ? (card as TarotCardData) : null;
    const macCard = !isTarot && card ? (card as MACCardData) : null;
    const statusText = drawn.isReversed ? '⚡ Теневой аспект (Вытесненное / Блок)' : '✨ Прямой ресурс (Осознанность / Сила)';
    const statusBg = drawn.isReversed ? '#4c0519' : '#064e3b';
    const statusColor = drawn.isReversed ? '#fda4af' : '#6ee7b7';

    cardsHtml += `
      <div style="background: rgba(22, 19, 41, 0.95); border: 1px solid rgba(234, 179, 8, 0.3); border-radius: 16px; padding: 20px; margin-bottom: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid rgba(255, 255, 255, 0.1); padding-bottom: 10px; margin-bottom: 12px;">
          <div>
            <span style="font-size: 11px; font-weight: bold; color: #eab308; text-transform: uppercase; letter-spacing: 1px;">
              Позиция 0${drawn.positionId}: ${drawn.positionTitle}
            </span>
            <h3 style="margin: 4px 0 0 0; font-size: 18px; color: #fef08a; font-weight: 700;">
              ${drawn.cardName}
            </h3>
            ${tarotCard ? `<div style="font-size: 12px; color: #c084fc; margin-top: 2px;">Архетип: ${tarotCard.archetype}</div>` : ''}
          </div>
          <span style="background: ${statusBg}; color: ${statusColor}; font-size: 11px; font-weight: bold; padding: 4px 10px; border-radius: 9999px; border: 1px solid rgba(255,255,255,0.1);">
            ${statusText}
          </span>
        </div>

        ${
          tarotCard
            ? `
          <div style="font-size: 13px; line-height: 1.6; color: #e2e8f0; margin-bottom: 12px;">
            <strong style="color: #fde047;">Психологическое толкование:</strong>
            ${drawn.isReversed ? tarotCard.shadowAspect : tarotCard.psychologicalMeaning}
          </div>

          <div style="background: rgba(0, 0, 0, 0.4); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 12px; padding: 12px; margin-bottom: 10px; font-size: 12px;">
            <div style="color: #38bdf8; font-weight: 600; margin-bottom: 4px;">❓ Вопрос для терапевтической рефлексии:</div>
            <div style="color: #f1f5f9; font-style: italic;">«${tarotCard.reflectionQuestions[0]}»</div>
          </div>

          <div style="display: flex; gap: 10px; font-size: 11px;">
            <div style="flex: 1; background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.2); padding: 8px 12px; border-radius: 10px; color: #a7f3d0;">
              <strong>✨ Аффирмация:</strong> «${tarotCard.affirmation}»
            </div>
            <div style="flex: 1; background: rgba(168, 85, 247, 0.1); border: 1px solid rgba(168, 85, 247, 0.2); padding: 8px 12px; border-radius: 10px; color: #e9d5ff;">
              <strong>🌿 Телесная практика:</strong> ${tarotCard.psychologicalPractice}
            </div>
          </div>
        `
            : ''
        }

        ${
          macCard
            ? `
          <div style="font-size: 13px; line-height: 1.6; color: #e2e8f0; margin-bottom: 10px;">
            <strong style="color: #34d399;">Метафора:</strong> ${macCard.metaphor}
          </div>
          <div style="font-size: 12px; color: #38bdf8; margin-bottom: 8px;">
            <strong>Терапевтическая цель:</strong> ${macCard.therapeuticGoal}
          </div>
          <div style="background: rgba(0, 0, 0, 0.4); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 12px; padding: 12px; font-size: 12px; color: #fde047;">
            <strong>Коучинговый вопрос:</strong> «${macCard.coachingQuestion}»
          </div>
        `
            : ''
        }

        ${
          drawn.userNotes
            ? `
          <div style="margin-top: 10px; padding: 8px 12px; background: rgba(234, 179, 8, 0.1); border: 1px dashed rgba(234, 179, 8, 0.3); border-radius: 10px; font-size: 12px; color: #fef08a;">
            <strong>Личные инсайты:</strong> ${drawn.userNotes}
          </div>
        `
            : ''
        }
      </div>
    `;
  });

  container.innerHTML = `
    <!-- Header -->
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid rgba(234, 179, 8, 0.4); padding-bottom: 16px; margin-bottom: 24px;">
      <div>
        <div style="font-size: 24px; font-weight: 800; color: #fde047; letter-spacing: 0.5px;">
          🔮 PsyTarot & MAC Studio
        </div>
        <div style="font-size: 12px; color: #c084fc; margin-top: 2px;">
          Психологический терапевтический отчёт по раскладу
        </div>
      </div>
      <div style="text-align: right; font-size: 12px; color: #94a3b8;">
        <div><strong>Практик:</strong> ${clientName}</div>
        <div><strong>Дата:</strong> ${dateStr}</div>
      </div>
    </div>

    <!-- Reading Context -->
    <div style="background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 16px; padding: 16px 20px; margin-bottom: 24px;">
      <div style="font-size: 12px; color: #eab308; font-weight: 700; text-transform: uppercase;">
        Расклад: ${record.spreadTitle} (${record.drawnCards.length} карт)
      </div>
      <div style="font-size: 15px; font-weight: 600; color: #ffffff; margin-top: 4px;">
        Запрос: «${record.userQuery || 'Глубинное самопознание и исследование ситуации'}»
      </div>
    </div>

    <!-- Cards List -->
    <div>
      ${cardsHtml}
    </div>

    <!-- Holistic Synthesis -->
    <div style="background: linear-gradient(135deg, rgba(76, 29, 149, 0.5), rgba(15, 23, 42, 0.9)); border: 1px solid rgba(234, 179, 8, 0.4); border-radius: 16px; padding: 20px; margin-top: 20px;">
      <h3 style="margin: 0 0 10px 0; font-size: 16px; color: #fde047; font-weight: 700;">
        🔮 Целостный Интегративный Психологический Синтез
      </h3>
      <div style="font-size: 13px; line-height: 1.7; color: #f1f5f9; white-space: pre-line;">
        ${record.overallSynthesis}
      </div>
    </div>

    <!-- Footer -->
    <div style="border-top: 1px solid rgba(255, 255, 255, 0.1); margin-top: 30px; padding-top: 12px; text-align: center; font-size: 11px; color: #64748b;">
      Документ сгенерирован в приложении PsyTarot & MAC Studio • Конфиденциально для психологической работы
    </div>
  `;

  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#0b0914',
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = pdfWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
    heightLeft -= pdfHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;
    }

    const safeTitle = record.spreadTitle.replace(/[^a-zA-Zа-яА-Я0-9]/g, '_').substring(0, 25);
    pdf.save(`psytarot_${safeTitle}_${Date.now()}.pdf`);
  } catch (err) {
    console.error('PDF generation error:', err);
  } finally {
    document.body.removeChild(container);
  }
}
