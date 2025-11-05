// ============================================
// PDF-EXPORT.JS - VERSÃO CORRIGIDA
// Sistema de Exportação PDF Executivo para Simulador de Consumo
// ============================================

/**
 * Gera PDF Executivo Profissional
 * @param {Function} saveRoom - Função para salvar o cômodo atual
 * @param {string} currentRoom - Nome do cômodo atual
 * @param {Function} getAllRoomsData - Função que retorna dados de todos os cômodos
 * @param {HTMLElement} tarifaInput - Input da tarifa
 */
async function gerarPDFExecutivo(saveRoom, currentRoom, getAllRoomsData, tarifaInput) {
  try {
    // Salvar cômodo atual antes de gerar relatório
    saveRoom(currentRoom);
    
    // Coletar todos os dados
    const allRooms = getAllRoomsData();
    const tarifa = Number(tarifaInput.value || 0);
    const totalKwhCasa = allRooms.reduce((s, d) => s + d.totalKwh, 0);
    const totalCustoCasa = totalKwhCasa * tarifa;
    const totalAparelhosCasa = allRooms.reduce((s, d) => s + d.count, 0);
    
    // Coletar top 10 aparelhos
    const allAparelhos = [];
    allRooms.forEach(roomData => {
      roomData.rows.forEach(row => {
        allAparelhos.push({
          nome: row.nome,
          room: roomData.room,
          potencia: row.potencia,
          horas: row.horas,
          minutos: row.minutos,
          kwh: row.kwh,
          custo: row.kwh * tarifa
        });
      });
    });
    allAparelhos.sort((a, b) => b.kwh - a.kwh);
    const top10 = allAparelhos.slice(0, 10);
    
    // Identificar pontos de atenção
    const pontosAtencao = [];
    if (totalKwhCasa > 500) {
      pontosAtencao.push('Consumo total acima de 500 kWh/mes - considere revisar os equipamentos de maior consumo.');
    }
    if (top10.length > 0 && top10[0].kwh > totalKwhCasa * 0.3) {
      pontosAtencao.push(`O aparelho "${top10[0].nome}" representa mais de 30% do consumo total.`);
    }
    
    // Calcular economia potencial (estimativa de 15% com otimização)
    const economiaPotencial = totalCustoCasa * 0.15;
    
    // Criar novo documento PDF
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    
    // Data formatada
    const dataAtual = new Date().toLocaleDateString('pt-BR', { 
      day: '2-digit', 
      month: 'long', 
      year: 'numeric' 
    });
    
    // ============================================
    // PÁGINA 1: CAPA EXECUTIVA
    // ============================================
    
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    
    doc.setFillColor(251, 191, 36);
    doc.rect(0, 0, pageWidth, 8, 'F');
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(251, 191, 36);
    doc.text('ENERGIA', pageWidth / 2, 55, { align: 'center' });
    
    doc.setFontSize(32);
    doc.text('RELATORIO EXECUTIVO', pageWidth / 2, 85, { align: 'center' });
    
    doc.setFontSize(20);
    doc.setTextColor(226, 232, 240);
    doc.text('Analise de Consumo Energetico', pageWidth / 2, 100, { align: 'center' });
    
    doc.setDrawColor(251, 191, 36);
    doc.setLineWidth(1);
    doc.line(pageWidth / 2 - 30, 110, pageWidth / 2 + 30, 110);
    
    doc.setFontSize(12);
    doc.setTextColor(203, 213, 225);
    doc.setFont('helvetica', 'normal');
    doc.text('Diagnostico Completo de Eficiencia Energetica', pageWidth / 2, 125, { align: 'center' });
    doc.text('Residencial e Oportunidades de Economia', pageWidth / 2, 132, { align: 'center' });
    
    const infoY = pageHeight - 60;
    doc.setDrawColor(71, 85, 105);
    doc.setLineWidth(0.5);
    doc.line(margin, infoY, pageWidth - margin, infoY);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(251, 191, 36);
    doc.text('Data de Emissao:', margin, infoY + 10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(203, 213, 225);
    doc.text(dataAtual, margin, infoY + 17);
    
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(251, 191, 36);
    doc.text('Periodo de Analise:', pageWidth - margin, infoY + 10, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(203, 213, 225);
    doc.text('Mensal (30 dias)', pageWidth - margin, infoY + 17, { align: 'right' });
    
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.text('Eletromagicos Energy Solutions (c) 2025', pageWidth / 2, pageHeight - 25, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.text('Consultoria Especializada em Eficiencia Energetica', pageWidth / 2, pageHeight - 20, { align: 'center' });

    // ============================================
    // PÁGINA 2: SUMÁRIO EXECUTIVO
    // ============================================
    doc.addPage();
    
    doc.setFillColor(245, 158, 11);
    doc.rect(0, 0, pageWidth, 15, 'F');
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text('SUMARIO EXECUTIVO', margin, 10);
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text('Visao Geral e Indicadores-Chave de Performance (KPIs)', margin, 25);
    
    let yPos = 35;
    
    doc.setFillColor(255, 251, 235);
    doc.setDrawColor(245, 158, 11);
    doc.setLineWidth(1.5);
    doc.rect(margin, yPos, pageWidth - 2 * margin, 35, 'FD');
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(146, 64, 14);
    doc.text('PRINCIPAIS CONCLUSOES', margin + 5, yPos + 7);
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(69, 26, 3);
    const conclusaoTexto = `Este relatorio apresenta uma analise detalhada do consumo energetico de sua residencia, identificando os principais pontos de consumo e oportunidades de otimizacao. Os dados foram coletados atraves de simulacao baseada em padroes reais de uso domestico.`;
    const conclusaoLines = doc.splitTextToSize(conclusaoTexto, pageWidth - 2 * margin - 10);
    doc.text(conclusaoLines, margin + 5, yPos + 13);
    
    doc.setFont('helvetica', 'bold');
    doc.text(`Tarifa aplicada: R$ ${tarifa.toFixed(3)}/kWh`, margin + 5, yPos + 30);
    
    yPos += 45;
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('INDICADORES PRINCIPAIS', margin, yPos);
    
    yPos += 8;
    
    const cardWidth = (pageWidth - 2 * margin - 10) / 2;
    const cardHeight = 30;
    const cardGap = 5;
    
    // Card 1: Consumo Total
    doc.setFillColor(240, 253, 244);
    doc.setDrawColor(134, 239, 172);
    doc.setLineWidth(0.5);
    doc.rect(margin, yPos, cardWidth, cardHeight, 'FD');
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(22, 101, 52);
    doc.text('CONSUMO TOTAL MENSAL', margin + cardWidth / 2, yPos + 7, { align: 'center' });
    doc.setFontSize(18);
    doc.setTextColor(21, 128, 61);
    doc.text(`${totalKwhCasa.toFixed(2)} kWh`, margin + cardWidth / 2, yPos + 17, { align: 'center' });
    doc.setFontSize(7);
    doc.text('Estimativa para 30 dias', margin + cardWidth / 2, yPos + 23, { align: 'center' });
    
    // Card 2: Custo Total
    doc.setFillColor(255, 251, 235);
    doc.setDrawColor(253, 224, 71);
    doc.rect(margin + cardWidth + cardGap, yPos, cardWidth, cardHeight, 'FD');
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(146, 64, 14);
    doc.text('CUSTO TOTAL MENSAL', margin + cardWidth + cardGap + cardWidth / 2, yPos + 7, { align: 'center' });
    doc.setFontSize(18);
    doc.setTextColor(180, 83, 9);
    doc.text(money(totalCustoCasa), margin + cardWidth + cardGap + cardWidth / 2, yPos + 17, { align: 'center' });
    doc.setFontSize(7);
    doc.text('Valor estimado na conta de luz', margin + cardWidth + cardGap + cardWidth / 2, yPos + 23, { align: 'center' });
    
    yPos += cardHeight + cardGap;
    
    // Card 3: Ambientes
    doc.setFillColor(239, 246, 255);
    doc.setDrawColor(147, 197, 253);
    doc.rect(margin, yPos, cardWidth, cardHeight, 'FD');
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 64, 175);
    doc.text('AMBIENTES MONITORADOS', margin + cardWidth / 2, yPos + 7, { align: 'center' });
    doc.setFontSize(18);
    doc.setTextColor(29, 78, 216);
    doc.text('5', margin + cardWidth / 2, yPos + 17, { align: 'center' });
    doc.setFontSize(7);
    doc.text('Comodos analisados', margin + cardWidth / 2, yPos + 23, { align: 'center' });
    
    // Card 4: Total Aparelhos
    doc.setFillColor(250, 245, 255);
    doc.setDrawColor(216, 180, 254);
    doc.rect(margin + cardWidth + cardGap, yPos, cardWidth, cardHeight, 'FD');
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(107, 33, 168);
    doc.text('TOTAL DE APARELHOS', margin + cardWidth + cardGap + cardWidth / 2, yPos + 7, { align: 'center' });
    doc.setFontSize(18);
    doc.setTextColor(124, 58, 237);
    doc.text(String(totalAparelhosCasa), margin + cardWidth + cardGap + cardWidth / 2, yPos + 17, { align: 'center' });
    doc.setFontSize(7);
    doc.text('Equipamentos cadastrados', margin + cardWidth + cardGap + cardWidth / 2, yPos + 23, { align: 'center' });
    
    yPos += cardHeight + 10;
    
    // Pontos de Atenção
    if (pontosAtencao.length > 0) {
      doc.setFillColor(254, 242, 242);
      doc.setDrawColor(239, 68, 68);
      doc.setLineWidth(1.5);
      const boxHeight = 10 + (pontosAtencao.length * 8);
      doc.rect(margin, yPos, pageWidth - 2 * margin, boxHeight, 'FD');
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(153, 27, 27);
      doc.text('PONTOS DE ATENCAO', margin + 5, yPos + 7);
      
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(127, 29, 29);
      let atencaoY = yPos + 13;
      pontosAtencao.forEach(ponto => {
        const linhas = doc.splitTextToSize(ponto, pageWidth - 2 * margin - 10);
        doc.text(linhas, margin + 5, atencaoY);
        atencaoY += linhas.length * 4;
      });
      
      yPos += boxHeight + 5;
    }
    
    // Projeção Anual
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('PROJECAO ANUAL', margin, yPos);
    
    yPos += 8;
    
    const smallCardWidth = (pageWidth - 2 * margin - 10) / 3;
    const smallCardHeight = 22;
    
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.3);
    doc.rect(margin, yPos, smallCardWidth, smallCardHeight, 'FD');
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text('Consumo Anual', margin + smallCardWidth / 2, yPos + 7, { align: 'center' });
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(`${(totalKwhCasa * 12).toFixed(0)} kWh`, margin + smallCardWidth / 2, yPos + 16, { align: 'center' });
    
    doc.setFillColor(248, 250, 252);
    doc.rect(margin + smallCardWidth + cardGap, yPos, smallCardWidth, smallCardHeight, 'FD');
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Custo Anual', margin + smallCardWidth + cardGap + smallCardWidth / 2, yPos + 7, { align: 'center' });
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(money(totalCustoCasa * 12), margin + smallCardWidth + cardGap + smallCardWidth / 2, yPos + 16, { align: 'center' });
    
    doc.setFillColor(248, 250, 252);
    doc.rect(margin + 2 * (smallCardWidth + cardGap), yPos, smallCardWidth, smallCardHeight, 'FD');
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Media Diaria', margin + 2 * (smallCardWidth + cardGap) + smallCardWidth / 2, yPos + 7, { align: 'center' });
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(`${(totalKwhCasa / 30).toFixed(2)} kWh`, margin + 2 * (smallCardWidth + cardGap) + smallCardWidth / 2, yPos + 16, { align: 'center' });
    
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.setFont('helvetica', 'normal');
    doc.text('Relatorio Executivo de Consumo Energetico', margin, pageHeight - 10);
    doc.text('Pagina 2', pageWidth / 2, pageHeight - 10, { align: 'center' });
    doc.text(dataAtual, pageWidth - margin, pageHeight - 10, { align: 'right' });
    
   // ============================================
    // PÁGINA 3: ANÁLISE POR CÔMODO
    // ============================================
    doc.addPage();
    
    // Cabeçalho da página
    doc.setFillColor(245, 158, 11);
    doc.rect(0, 0, pageWidth, 15, 'F');
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text('ANALISE POR COMODO', margin, 10);
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text('Distribuicao de Consumo e Custos por Ambiente', margin, 25);
    
    yPos = 35;
    
    // Tabela de consumo por cômodo
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('CONSUMO DETALHADO POR COMODO', margin, yPos);
    
    yPos += 8;
    
    // Cabeçalho da tabela
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.rect(margin, yPos, pageWidth - 2 * margin, 10, 'FD');
    
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text('Comodo', margin + 5, yPos + 6);
    doc.text('kWh/mes', margin + 60, yPos + 6, { align: 'right' });
    doc.text('R$/mes', margin + 95, yPos + 6, { align: 'right' });
    doc.text('% Total', margin + 130, yPos + 6, { align: 'right' });
    doc.text('Aparelhos', pageWidth - margin - 5, yPos + 6, { align: 'right' });
    
    yPos += 10;
    
    // Linhas da tabela
    allRooms.forEach((roomData, index) => {
      const custo = roomData.totalKwh * tarifa;
      const perc = totalKwhCasa > 0 ? (roomData.totalKwh / totalKwhCasa * 100).toFixed(1) : '0.0';
      
      if (index % 2 === 0) {
        doc.setFillColor(248, 250, 252);
      } else {
        doc.setFillColor(255, 255, 255);
      }
      doc.rect(margin, yPos, pageWidth - 2 * margin, 10, 'F');
      
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      doc.text(roomData.room, margin + 5, yPos + 6);
      
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(16, 185, 129);
      doc.text(`${roomData.totalKwh.toFixed(2)}`, margin + 60, yPos + 6, { align: 'right' });
      
      doc.setTextColor(251, 191, 36);
      doc.text(money(custo), margin + 95, yPos + 6, { align: 'right' });
      
      doc.setTextColor(59, 130, 246);
      doc.text(`${perc}%`, margin + 130, yPos + 6, { align: 'right' });
      
      doc.setTextColor(15, 23, 42);
      doc.text(String(roomData.count), pageWidth - margin - 5, yPos + 6, { align: 'right' });
      
      yPos += 10;
    });
    
    // Linha de total
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 2;
    
    doc.setFillColor(245, 158, 11);
    doc.rect(margin, yPos, pageWidth - 2 * margin, 10, 'F');
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text('TOTAL GERAL', margin + 5, yPos + 6);
    doc.text(`${totalKwhCasa.toFixed(2)} kWh`, margin + 60, yPos + 6, { align: 'right' });
    doc.text(money(totalCustoCasa), margin + 95, yPos + 6, { align: 'right' });
    doc.text('100%', margin + 130, yPos + 6, { align: 'right' });
    doc.text(String(totalAparelhosCasa), pageWidth - margin - 5, yPos + 6, { align: 'right' });
    
    yPos += 20;
    
    // Ranking dos cômodos
    const roomsRanking = [...allRooms].sort((a, b) => b.totalKwh - a.totalKwh);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('RANKING DE CONSUMO', margin, yPos);
    
    yPos += 8;
    
    roomsRanking.forEach((roomData, index) => {
      if (roomData.totalKwh > 0) {
        const perc = totalKwhCasa > 0 ? (roomData.totalKwh / totalKwhCasa * 100).toFixed(1) : '0.0';
        
        // Barra de progresso
        const barWidth = (pageWidth - 2 * margin - 50) * (roomData.totalKwh / (roomsRanking[0].totalKwh || 1));
        const barColors = [
          [245, 158, 11],  // Laranja
          [59, 130, 246],   // Azul
          [16, 185, 129],   // Verde
          [139, 92, 246],   // Roxo
          [236, 72, 153]    // Rosa
        ];
        
        doc.setFillColor(...barColors[index % 5]);
        doc.rect(margin + 50, yPos, barWidth, 8, 'F');
        
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.3);
        doc.rect(margin + 50, yPos, pageWidth - 2 * margin - 50, 8, 'D');
        
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(`${index + 1}. ${roomData.room}`, margin, yPos + 6);
        
        doc.setFont('helvetica', 'normal');
        doc.text(`${perc}%`, pageWidth - margin, yPos + 6, { align: 'right' });
        
        yPos += 12;
      }
    });
    
    yPos += 10;
    
    // Oportunidades de Economia
    doc.setFillColor(236, 253, 245);
    doc.setDrawColor(16, 185, 129);
    doc.setLineWidth(1.5);
    doc.rect(margin, yPos, pageWidth - 2 * margin, 40, 'FD');
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(6, 95, 70);
    doc.text('OPORTUNIDADES DE ECONOMIA', margin + 5, yPos + 8);
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(6, 78, 59);
    const economiaTxt = `Com medidas de eficiencia energetica, e possivel economizar em media 15% do consumo total. Isso representa uma economia potencial de ${money(economiaPotencial)}/mes ou ${money(economiaPotencial * 12)}/ano.`;
    const economiaLines = doc.splitTextToSize(economiaTxt, pageWidth - 2 * margin - 10);
    doc.text(economiaLines, margin + 5, yPos + 15);
    
    doc.setFont('helvetica', 'bold');
    doc.text('Dica: Concentre esforços nos comodos de maior consumo para resultados mais rápidos.', margin + 5, yPos + 32);
    
    // Rodapé
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.setFont('helvetica', 'normal');
    doc.text('Relatorio Executivo de Consumo Energetico', margin, pageHeight - 10);
    doc.text('Pagina 3', pageWidth / 2, pageHeight - 10, { align: 'center' });
    doc.text(dataAtual, pageWidth - margin, pageHeight - 10, { align: 'right' });
    
    // ============================================
    // PÁGINA 4: TOP 10 APARELHOS E CONCLUSÃO
    // ============================================
    doc.addPage();
    
    // Cabeçalho da página
    doc.setFillColor(245, 158, 11);
    doc.rect(0, 0, pageWidth, 15, 'F');
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text('TOP 10 APARELHOS', margin, 10);
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text('Equipamentos com Maior Consumo Energtico', margin, 25);
    
    yPos = 35;
    
    if (top10.length > 0) {
      // Cabeçalho da tabela
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.rect(margin, yPos, pageWidth - 2 * margin, 10, 'FD');
      
      doc.setFontSize(7);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105);
      doc.text('#', margin + 3, yPos + 6);
      doc.text('Aparelho', margin + 12, yPos + 6);
      doc.text('Comodo', margin + 75, yPos + 6);
      doc.text('Potencia', margin + 105, yPos + 6, { align: 'right' });
      doc.text('h/dia', margin + 130, yPos + 6, { align: 'right' });
      doc.text('kWh/mes', margin + 148, yPos + 6, { align: 'right' });
      doc.text('R$/mes', pageWidth - margin - 5, yPos + 6, { align: 'right' });
      
      yPos += 10;
      
      // Linhas dos aparelhos
      top10.forEach((ap, index) => {
        const horasTotais = (ap.horas + (ap.minutos / 60)).toFixed(1);
        
        if (index % 2 === 0) {
          doc.setFillColor(248, 250, 252);
        } else {
          doc.setFillColor(255, 255, 255);
        }
        
        // Destaque para os 3 primeiros
        if (index < 3) {
          doc.setFillColor(255, 251, 235);
        }
        
        doc.rect(margin, yPos, pageWidth - 2 * margin, 10, 'F');
        
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(251, 191, 36);
        doc.text(`${index + 1}`, margin + 3, yPos + 6);
        
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(15, 23, 42);
        const nomeAparelho = ap.nome.length > 25 ? ap.nome.substring(0, 22) + '...' : ap.nome;
        doc.text(nomeAparelho, margin + 12, yPos + 6);
        
        doc.setTextColor(100, 116, 139);
        doc.text(ap.room, margin + 75, yPos + 6);
        
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(`${ap.potencia}W`, margin + 105, yPos + 6, { align: 'right' });
        
        doc.setFont('helvetica', 'normal');
        doc.text(`${horasTotais}h`, margin + 130, yPos + 6, { align: 'right' });
        
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(16, 185, 129);
        doc.text(`${ap.kwh.toFixed(2)}`, margin + 145, yPos + 6, { align: 'right' });
        
        doc.setTextColor(251, 191, 36);
        doc.text(money(ap.custo), pageWidth - margin - 5, yPos + 6, { align: 'right' });
        
        yPos += 10;
      });
      
      yPos += 10;
      
      // Análise do Top 3
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('ANALISE DO TOP 3', margin, yPos);
      
      yPos += 8;
      
      const top3Total = top10.slice(0, 3).reduce((s, ap) => s + ap.kwh, 0);
      const top3Perc = totalKwhCasa > 0 ? (top3Total / totalKwhCasa * 100).toFixed(1) : '0.0';
      
      doc.setFillColor(254, 242, 242);
      doc.setDrawColor(239, 68, 68);
      doc.setLineWidth(1);
      doc.rect(margin, yPos, pageWidth - 2 * margin, 25, 'FD');
      
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(127, 29, 29);
      const top3Text = `Os 3 aparelhos com maior consumo representam ${top3Perc}% do consumo total da residencia (${top3Total.toFixed(2)} kWh/mes). Focar na otimizacao destes equipamentos pode gerar economia significativa.`;
      const top3Lines = doc.splitTextToSize(top3Text, pageWidth - 2 * margin - 10);
      doc.text(top3Lines, margin + 5, yPos + 7);
      
      yPos += 30;
      
      // Recomendações específicas
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('RECOMENDACOES ESPECIFICAS', margin, yPos);
      
      yPos += 8;
      
      const recomendacoes = [];
      
      // Verificar chuveiro elétrico
      const chuveiro = allAparelhos.find(ap => ap.nome.toLowerCase().includes('chuveiro'));
      if (chuveiro && chuveiro.kwh > 50) {
        recomendacoes.push('Considere reduzir o tempo de banho ou usar aquecimento solar para reduzir custos com chuveiro eletrico.');
      }
      
      // Verificar ar-condicionado
      const arCond = allAparelhos.find(ap => ap.nome.toLowerCase().includes('ar-condicionado') || ap.nome.toLowerCase().includes('ar condicionado'));
      if (arCond) {
        recomendacoes.push('Configure o ar-condicionado para 23-24C e use timer para desligar durante a noite.');
      }
      
      // Verificar geladeira
      const geladeira = allAparelhos.find(ap => ap.nome.toLowerCase().includes('geladeira'));
      if (geladeira) {
        recomendacoes.push('Verifique as borrachas de vedacao da geladeira e mantenha-a afastada da parede.');
      }
      
      // Recomendação geral
      recomendacoes.push('Substitua lampadas antigas por LED para economia de ate 80% na iluminacao.');
      recomendacoes.push('Desligue aparelhos da tomada quando nao estiver usando (modo standby consome energia).');
      
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      
      recomendacoes.forEach(rec => {
        const recLines = doc.splitTextToSize(`• ${rec}`, pageWidth - 2 * margin - 5);
        doc.text(recLines, margin + 5, yPos);
        yPos += recLines.length * 5 + 2;
      });
      
    } else {
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text('Nenhum aparelho cadastrado no sistema.', margin, yPos);
    }
    
    // Box de conclusão final
    yPos = pageHeight - 65;
    
    doc.setFillColor(236, 253, 245);
    doc.setDrawColor(16, 185, 129);
    doc.setLineWidth(1.5);
    doc.rect(margin, yPos, pageWidth - 2 * margin, 45, 'FD');
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(6, 95, 70);
    doc.text('CONCLUSAO E PROXIMOS PASSOS', margin + 5, yPos + 8);
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(6, 78, 59);
    const conclusaoFinal = `Este relatorio demonstra que o consumo atual e de ${totalKwhCasa.toFixed(2)} kWh/mes (${money(totalCustoCasa)}/mes). Implementando as recomendacoes sugeridas, voce pode economizar ate ${money(economiaPotencial)}/mes.`;
    const conclusaoFinalLines = doc.splitTextToSize(conclusaoFinal, pageWidth - 2 * margin - 10);
    doc.text(conclusaoFinalLines, margin + 5, yPos + 16);
    
    doc.setFont('helvetica', 'bold');
    doc.text('Proximos passos:', margin + 5, yPos + 28);
    doc.setFont('helvetica', 'normal');
    doc.text('1. Priorize acoes nos equipamentos de maior consumo', margin + 5, yPos + 33);
    doc.text('2. Monitore o consumo mensalmente para acompanhar progressos', margin + 5, yPos + 38);
    
    // Rodapé final
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.setFont('helvetica', 'normal');
    doc.text('Relatorio Executivo de Consumo Energetico', margin, pageHeight - 10);
    doc.text('Pagina 4', pageWidth / 2, pageHeight - 10, { align: 'center' });
    doc.text(dataAtual, pageWidth - margin, pageHeight - 10, { align: 'right' });


    // Salvar o PDF
    const nomeArquivo = `Relatorio_Executivo_Energia_${new Date().toISOString().slice(0, 10)}.pdf`;
    doc.save(nomeArquivo);
    
    alert('✅ PDF Executivo gerado com sucesso!');
    console.log(`✅ PDF gerado: ${nomeArquivo}`);
    
  } catch (error) {
    console.error('Erro ao gerar PDF:', error);
    alert('❌ Erro ao gerar PDF. Verifique o console para mais detalhes.');
  }
}

// ============================================
// EXPORTAÇÕES
// ============================================
console.log('✅ pdf-export.js carregado com sucesso!');