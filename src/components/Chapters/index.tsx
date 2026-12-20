import { useContext, useMemo } from "react";
import { Button, Typography, Card } from "antd";
import { BellOutlined, SortAscendingOutlined } from "@ant-design/icons";

import { IChapter } from "@/mocks/data";

import Chapter from "./Chapter";
import { DataContext } from "@/context/DataProvider";

import { handleLastReadTime } from "@/utils/helpers";

const { Text } = Typography;

interface ILastChapter {
  chapter: IChapter;
  otherInfo: string;
}

export default function Chapters() {
  const data = useContext(DataContext);

  const chapterLastRead = useMemo<ILastChapter | undefined>(() => {
    const mangaId = data?.manga?.id;
    const lastRead = mangaId ? data?.user?.[mangaId] : undefined;
    if (!lastRead?.lastReadId || !data?.manga?.chapters?.length) {
      return undefined;
    }
    const _chapterLastRead = data.manga.chapters.find(
      (chap: IChapter) => chap.id === lastRead.lastReadId
    );
    if (!_chapterLastRead) {
      return undefined;
    }
    const otherInfo = handleLastReadTime(lastRead.lastReadDate);
    return { chapter: { ..._chapterLastRead }, otherInfo };
  }, [data]);

  if (!data) {
    return null;
  }

  const {
    manga: { id, chapters, publishDay, pricing },
    user,
  } = data;

  return (
    <Card className="block block__chapters">
      {!!chapterLastRead && (
        <>
          <div className="mh-24">
            <Text className="block__title">Last read</Text>
          </div>
          <Card className="block block--no-margin">
            <Chapter {...chapterLastRead} isActive />
          </Card>
        </>
      )}

      <div className="mh-24 flex justify-between items-center pv2">
        <div>
          <Text className="block__title margin-left-24">
            {chapters?.length || 0} chapters{" "}
          </Text>
          <br />
          {!!publishDay && (
            <Text className="fs-sm o-45 margin-left-24">
              New chapter every {publishDay}
            </Text>
          )}
        </div>
        <div>
          <Button
            className="btn__transparent--override mr2"
            icon={<BellOutlined />}
          />
          <Button
            className="btn__transparent--override"
            icon={<SortAscendingOutlined />}
          />
        </div>
      </div>
      {chapters?.map((chap: IChapter) => (
        <Chapter
          key={chap.id}
          chapter={chap}
          isActive={chapterLastRead?.chapter?.id === chap.id}
          isFree={
            chap?.chapNum && pricing?.freeChaps
              ? chap?.chapNum <= pricing?.freeChaps
              : false
          }
          pricePerChap={pricing?.pricePerChap}
        />
      ))}
    </Card>
  );
}
