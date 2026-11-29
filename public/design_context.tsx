const assetPathPrefix = "./assets";
const imgMessagesSquare = `${assetPathPrefix}/43e0d.svg`;
const imgPlus = `${assetPathPrefix}/a128d.svg`;
const imgMessageSquare = `${assetPathPrefix}/1a818.svg`;
const imgSettings = `${assetPathPrefix}/c0b8b.svg`;
const imgPanelLeftClose = `${assetPathPrefix}/d0157.svg`;
const imgMessageCircle = `${assetPathPrefix}/edd08.svg`;
const imgArrowUp = `${assetPathPrefix}/50904.svg`;

export default function BaselineEmptyChat() {
  return (
    <div className="bg-white content-stretch flex items-start relative size-full" data-node-id="2:1288" data-name="Baseline empty chat">
      <div className="bg-[#f8f8f9] border-[#e7e7eb] border-r border-solid content-stretch flex flex-col gap-[32px] h-[900px] items-start overflow-clip pb-[20px] pt-[28px] px-[16px] relative shrink-0 w-[248px]" data-node-id="2:1289" data-name="Sidebar">
        <div className="content-stretch flex gap-[10px] items-center overflow-clip px-[12px] relative shrink-0" data-node-id="2:1290" data-name="Brand">
          <div className="relative shrink-0 size-[24px]" data-node-id="2:1291" data-name="messages-square">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgMessagesSquare} />
          </div>
          <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#242428] text-[19px] whitespace-nowrap" data-node-id="2:1293">
            ChatAssist
          </p>
        </div>
        <div className="bg-white border border-[#e7e7eb] border-solid content-stretch flex gap-[10px] h-[44px] items-center overflow-clip px-[16px] relative rounded-[8px] shrink-0 w-full" data-node-id="2:1294" data-name="New chat">
          <div className="relative shrink-0 size-[18px]" data-node-id="2:1295" data-name="plus">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPlus} />
          </div>
          <p className="[word-break:break-word] font-['Inter:Medium'] font-medium leading-[normal] not-italic relative shrink-0 text-[#242428] text-[14px] whitespace-nowrap" data-node-id="2:1297">
            New chat
          </p>
        </div>
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="2:1298" data-name="Chat history">
          <p className="[word-break:break-word] font-['Inter:Medium'] font-medium leading-[normal] not-italic relative shrink-0 text-[#97979f] text-[12px] whitespace-nowrap" data-node-id="2:1299">
            Recent chats
          </p>
          <div className="content-stretch flex gap-[10px] h-[40px] items-center overflow-clip px-[12px] relative shrink-0 w-full" data-node-id="2:1300" data-name="History item">
            <div className="relative shrink-0 size-[16px]" data-node-id="2:1301" data-name="message-square">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgMessageSquare} />
            </div>
            <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[normal] min-w-px not-italic overflow-hidden relative text-[#73737c] text-[13px] text-ellipsis whitespace-nowrap" data-node-id="2:1303">
              Planning a study week
            </p>
          </div>
          <div className="content-stretch flex gap-[10px] h-[40px] items-center overflow-clip px-[12px] relative shrink-0 w-full" data-node-id="2:1304" data-name="History item">
            <div className="relative shrink-0 size-[16px]" data-node-id="2:1305" data-name="message-square">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgMessageSquare} />
            </div>
            <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[normal] min-w-px not-italic overflow-hidden relative text-[#73737c] text-[13px] text-ellipsis whitespace-nowrap" data-node-id="2:1307">
              Photosynthesis explained
            </p>
          </div>
          <div className="content-stretch flex gap-[10px] h-[40px] items-center overflow-clip px-[12px] relative shrink-0 w-full" data-node-id="2:1308" data-name="History item">
            <div className="relative shrink-0 size-[16px]" data-node-id="2:1309" data-name="message-square">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgMessageSquare} />
            </div>
            <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[normal] min-w-px not-italic overflow-hidden relative text-[#73737c] text-[13px] text-ellipsis whitespace-nowrap" data-node-id="2:1311">
              Ideas for a group project
            </p>
          </div>
        </div>
        <div className="absolute content-stretch flex gap-[10px] h-[48px] items-center left-[16px] overflow-clip px-[12px] rounded-[8px] top-[830px] w-[216px]" data-node-id="2:1312" data-name="Settings navigation">
          <div className="relative shrink-0 size-[19px]" data-node-id="2:1313" data-name="settings">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgSettings} />
          </div>
          <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#242428] text-[14px] whitespace-nowrap" data-node-id="2:1315">
            Settings
          </p>
        </div>
      </div>
      <div className="content-stretch flex flex-col h-[900px] items-start overflow-clip relative shrink-0 w-[1192px]" data-node-id="2:1316" data-name="Workspace">
        <div className="border-[#e7e7eb] border-b border-solid content-stretch flex h-[80px] items-center justify-between overflow-clip px-[36px] relative shrink-0 w-full" data-node-id="2:1317" data-name="Conversation header">
          <p className="[word-break:break-word] font-['Inter:Medium'] font-medium leading-[normal] not-italic relative shrink-0 text-[#242428] text-[14px] whitespace-nowrap" data-node-id="2:1318">
            New chat
          </p>
          <div className="relative shrink-0 size-[18px]" data-node-id="2:1319" data-name="panel-left-close">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPanelLeftClose} />
          </div>
        </div>
        <div className="absolute content-stretch flex flex-col gap-[12px] items-center left-[188px] overflow-clip top-[240px] w-[816px]" data-node-id="2:1321" data-name="Empty conversation">
          <div className="bg-[#f4f4f5] content-stretch flex items-center justify-center overflow-clip relative rounded-[12px] shrink-0 size-[44px]" data-node-id="2:1322" data-name="Chat symbol">
            <div className="relative shrink-0 size-[22px]" data-node-id="2:1323" data-name="message-circle">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgMessageCircle} />
            </div>
          </div>
          <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] min-w-full not-italic relative shrink-0 text-[#242428] text-[28px] text-center w-[min-content]" data-node-id="2:1325">
            What can I help with?
          </p>
          <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] min-w-full not-italic relative shrink-0 text-[#73737c] text-[14px] text-center w-[min-content]" data-node-id="2:1326">
            Ask a question, explore an idea, or work through a task.
          </p>
        </div>
        <div className="absolute bg-white border border-[#e7e7eb] border-solid content-stretch flex flex-col h-[132px] items-start justify-between left-[188px] overflow-clip p-[16px] rounded-[18px] top-[708px] w-[816px]" data-node-id="2:1327" data-name="Message composer">
          <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[25px] not-italic relative shrink-0 text-[#97979f] text-[16px] w-full" data-node-id="2:1328">
            Message ChatAssist...
          </p>
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="2:1329" data-name="Composer actions">
            <div className="h-[34px] relative shrink-0 w-px" data-node-id="2:1330" data-name="Composer spacing" />
            <div className="bg-[#e9e9ec] content-stretch flex gap-[8px] h-[36px] items-center justify-center overflow-clip px-[14px] relative rounded-[8px] shrink-0" data-node-id="2:1331" data-name="Send">
              <div className="relative shrink-0 size-[16px]" data-node-id="2:1332" data-name="arrow-up">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgArrowUp} />
              </div>
              <p className="[word-break:break-word] font-['Inter:Medium'] font-medium leading-[normal] not-italic relative shrink-0 text-[#97979f] text-[14px] whitespace-nowrap" data-node-id="2:1334">
                Send
              </p>
            </div>
          </div>
        </div>
        <div className="[word-break:break-word] absolute content-stretch flex font-['Inter:Regular'] font-normal items-center justify-between leading-[normal] left-[188px] not-italic overflow-clip top-[854px] w-[816px] whitespace-nowrap" data-node-id="2:1335" data-name="Composer helper">
          <p className="relative shrink-0 text-[#73737c] text-[14px]" data-node-id="2:1336">
            Write a message to start a conversation.
          </p>
          <p className="relative shrink-0 text-[#97979f] text-[12px]" data-node-id="2:1337">
            Shift + Enter for a new line
          </p>
        </div>
      </div>
    </div>
  );
}