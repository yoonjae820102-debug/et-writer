<ProductRequirementDocument>
  <ProductName>ET 영어 글쓰기 도움 서비스</ProductName>
  
  <Purpose>
    영어가 모국어가 아닌 중·고등학생들이 미국식 영어 환경에 적응할 수 있도록 글쓰기 방법을 안내하고, 주제를 추천하며, 학생이 직접 영어 글쓰기를 연습하고 피드백을 받을 수 있게 지원하는 웹 기반 학습 서비스입니다.
  </Purpose>
  
  <TargetUser>
    글로벌 환경에서 영어를 모국어로 사용하지 않는(EFL/ESL) 전 세계의 10대 학생들로, 미국식 영어 실력 향상과 자연스럽고 논리적인 영작문 능력 강화를 목표로 하는 학습자들입니다.
  </TargetUser>
  
  <UserPersonas>
    <Persona>
      <Name>Maria (마리아)</Name>
      <Location_Age>스페인, 16세</Location_Age>
      <Goal>향후 미국 대학 진학을 위해 토플(TOEFL) 수준의 영어 에세이 실력을 키우고자 함.</Goal>
      <PainPoint>자국어(스페인어)식 문장 구조에 익숙해, 긴 영어 문장을 쓸 때 어순이나 전치사 활용에서 잦은 오류가 발생함.</PainPoint>
      <Needs>어색한 문장을 원어민식 자연스러운 표현(콜로케이션)으로 다듬어주는 즉각적인 문법/표현 피드백.</Needs>
    </Persona>
    <Persona>
      <Name>Kenji (켄지)</Name>
      <Location_Age>일본, 15세</Location_Age>
      <Goal>글로벌 친구들과 소통하기 위해 자신이 좋아하는 취미(게임, 애니메이션)에 대한 영어 블로그를 운영하고 싶음.</Goal>
      <PainPoint>완벽한 문장을 써야 한다는 부담감 때문에 영어 글쓰기 자체에 두려움이 많고 시작을 어려워함.</PainPoint>
      <Needs>학업적이지 않고 흥미를 유발하는 친근한 글쓰기 주제 추천과, 자신감을 높여주는 긍정적인 형태의 피드백.</Needs>
    </Persona>
    <Persona>
      <Name>Aisha (아이샤)</Name>
      <Location_Age>인도네시아, 17세</Location_Age>
      <Goal>다양한 국적의 사람들과 영어로 토론하며 자기 주장을 명확하게 펼칠 수 있는 논리적 글쓰기(Debate/Academic Writing) 능력을 기르고자 함.</Goal>
      <PainPoint>서론-본론-결론 등 영어 에세이의 체계적인 구조를 잡는 훈련을 받지 못해, 글이 길어질수록 논점이 흩어짐.</PainPoint>
      <Needs>서론(Hook)부터 결론까지 이어지는 단계별 구조 가이드 및 문단 간 자연스러운 연결을 돕는 전환어(Transition words) 사용 피드백.</Needs>
    </Persona>
    <Persona>
      <Name>이지민</Name>
      <Location_Age>한국, 15세 (중학교 3학년)</Location_Age>
      <Goal>특목고 진학을 위해 영어 에세이 실력을 키우고, 자연스러운 원어민식 표현을 익히고자 함.</Goal>
      <PainPoint>문법 지식은 있으나 막상 긴 글을 쓸 때 어떤 표현을 써야 할지 막막함. 일률적인 글쓰기 주제에 흥미를 느끼지 못함.</PainPoint>
      <Needs>자신의 관심사에 맞는 흥미로운 글쓰기 주제 추천, 어색한 표현을 자연스럽게 다듬어주는 즉각적인 피드백.</Needs>
    </Persona>
    <Persona>
      <Name>박준호</Name>
      <Location_Age>한국, 17세 (고등학교 2학년)</Location_Age>
      <Goal>향후 교환학생 및 유학을 목표로 하며, 논리적이고 아카데믹한 영어 글쓰기(Academic Writing) 능력을 기르고 싶음.</Goal>
      <PainPoint>서론-본론-결론의 구조를 잡는 것을 어려워하며, 글이 길어지면 논점이 흐려지거나 문단 간 연결이 부자연스러워짐.</PainPoint>
      <Needs>단계별 글쓰기 구조 가이드(개요 작성법 등), 문단 간 논리적 연결성(전환어 사용)에 대한 구체적인 구조적 피드백.</Needs>
    </Persona>
  </UserPersonas>
  
  <Features>
    <Feature>
      <Name>글쓰기 가이드 및 개요 피드백</Name>
      <Description>3단계에서 선택한 에세이 템플릿(찬반, 문제 해결, 비교 대조)에 맞게 개요 입력 카드를 동적으로 렌더링하고 예시/설명을 제공합니다. 학생이 직접 쓴 개요에 대해 AI가 피드백을 제공(AI 개요 피드백 받기)하거나 자동으로 채우는(AI 개요 초안 채우기) 듀얼 기능을 지원합니다.</Description>
      <Priority>필수</Priority>
    </Feature>

    <Feature>
      <Name>주제 추천</Name>
      <Description>과제 지시문과 키워드를 분석하여 이에 어울리는 3가지 영문 에세이 주제를 추천합니다. OpenAI JSON 모드를 통해 정형화된 JSON 데이터 구조로 안정적인 결과를 도출합니다.</Description>
      <Priority>필수</Priority>
    </Feature>
    
    <Feature>
      <Name>구글 문서 실시간 연동 및 편집</Name>
      <Description>4단계에서 학생의 구글 드라이브와 연동하여 실제 구글 문서(Google Docs)를 iframe 형태로 통째로 임베드합니다. 공동 편집, 서식 지정 등 구글 문서의 기능을 그대로 활용합니다. 에디터 공간을 최대로 활용할 수 있도록 좌측 개요 패널을 접고 펼칠 수 있는 토글 기능과 4단계 진입 시 화면 가로폭을 동적으로 늘려주는 레이아웃 시스템을 탑재합니다.</Description>
      <Priority>필수</Priority>
    </Feature>

    <Feature>
      <Name>실시간 AI 피드백</Name>
      <Description>구글 문서 API를 통해 백그라운드에서 실시간 본문 텍스트를 파싱하여 가져오고, OpenAI API를 통해 구조(TEEL) 및 표현(Collocation) 중심의 건설적인 피드백을 실시간 제공합니다.</Description>
      <Priority>필수</Priority>
    </Feature>
  </Features>
  
  <TechnicalSpecifications>
    <AI_Engine>OpenAI Chat Completions API (gpt-4o-mini 모델, JSON Mode 활용)</AI_Engine>
    <Auth_Integration>Firebase Auth (Google 로그인 제공업체 연동 및 drive.file 권한 획득)</Auth_Integration>
    <Security>보안 조치로 구글 및 OpenAI API 키를 이중 난독화(Base64 인코딩 + 문자열 뒤집기)하여 소스코드 내부 상수로 안전하게 내장하여 별도 설정창 없이 즉시 배포하여 사용 가능하도록 구성</Security>
    <Database>Firestore (사용자별 과제 및 문서 매핑 상태의 실시간 보존 및 복원)</Database>
  </TechnicalSpecifications>

  <AcceptanceCriteria>
    <Criteria>에세이 구조(TEEL) 가이드가 템플릿별로 시각적 다이어그램(Mermaid)과 카드 형태로 제공된다.</Criteria>
    <Criteria>학생별 흥미와 난이도에 적합한 주제 추천 및 템플릿 추천이 예외 없이 안정적인 JSON 구조로 이루어진다.</Criteria>
    <Criteria>학생이 임베드된 구글 문서 편집기에서 글을 작성하고 저장할 수 있다.</Criteria>
    <Criteria>구글 문서에서 API로 본문을 안전하게 긁어와 정확하고 구체적인 문장/표현 피드백이 실시간으로 제공된다.</Criteria>
    <Criteria>구글 액세스 토큰 만료 시, 오류 알림 창 대신 구글 로그인 창이 팝업으로 연동되어 세션이 자동으로 갱신된다.</Criteria>
  </AcceptanceCriteria>
  
  <Milestones>
    <Milestone>
      <Name>기획 완료</Name>
      <DueDate>2026-07-15</DueDate>
    </Milestone>
    <Milestone>
      <Name>기본 기능 개발 완료</Name>
      <DueDate>2026-09-30</DueDate>
    </Milestone>
    <Milestone>
      <Name>베타 테스트 시작</Name>
      <DueDate>2026-10-31</DueDate>
    </Milestone>
    <Milestone>
      <Name>정식 서비스 출시</Name>
      <DueDate>2026-12-15</DueDate>
    </Milestone>
  </Milestones>
</ProductRequirementDocument>